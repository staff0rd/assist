import { afterEach, describe, expect, it, vi } from "vitest";
import { makeContextBreakdown } from "../../../../test/mothers/makeContextBreakdown";
import { makePty } from "../../../../test/mothers/makePty";
import { makeSession } from "../../../../test/mothers/makeSession";
import { broadcast, type SessionClient } from "../broadcast";
import { MIN_PROTOCOL_VERSION, PROTOCOL_VERSION } from "../buildHello";
import { daemonLog } from "../daemonLog";
import { dispatchMessage } from "../dispatchMessage";
import { messageHandlers } from "../messageHandlers";
import { SessionManager } from "../SessionManager";
import type { Session } from "../types";
import type { InProcessPeer } from "./inProcessClient";
import { inProcessTransport } from "./inProcessTransport";
import type { LinkSpec } from "./LinkStatus";
import { autoRestartBlocker } from "../../web/updates/autoRestart/autoRestartBlocker";

const loop = { phase: "waiting" as const, since: "2026-01-01T00:00:00Z" };

const helloName = vi.hoisted(() => ({ current: "pc-windows" }));

vi.mock("../../shared/resolveNodeName", () => ({
	resolveNodeName: () => helloName.current,
}));
vi.mock("../loadPersistedSessions", () => ({
	loadPersistedSessions: vi.fn(() => []),
	persistLiveSessions: vi.fn(),
}));
vi.mock("../loadActiveSelection", () => ({
	loadActiveSelection: vi.fn(() => ({})),
	saveActiveSelection: vi.fn(),
}));
vi.mock("../../shared/discoverSessions", () => ({
	discoverSessions: async () => [
		{
			sessionId: "h1",
			name: "h1",
			project: "p",
			cwd: "",
			timestamp: "2026-01-01T00:00:00Z",
			origin: "wsl" as const,
		},
	],
}));
vi.mock("../../shared/parseTranscript", () => ({
	parseTranscript: async (id: string) => [{ role: "user", text: `t-${id}` }],
}));
vi.mock("../hasTranscriptOnDisk", () => ({ hasTranscriptOnDisk: () => true }));
vi.mock("../killPtyTree", () => ({ killPtyTree: vi.fn() }));
vi.mock("../daemonLog", () => ({
	daemonLog: vi.fn(),
	relayDaemonLog: vi.fn(),
	recentDaemonLogLines: () => [],
}));

vi.mock("./readSessionPin", () => ({
	readSessionPin: (cwd: string) =>
		cwd === "/git/pinned" ? "pc-windows" : undefined,
}));
vi.mock("../../../backlog/getCurrentOrigin", () => ({
	getCurrentOrigin: () => "github.com/me/app",
	resolveCurrentOrigin: () => ({ origin: "github.com/me/app", stable: true }),
}));
vi.mock("../../../backlog/resolveRepoLocation", () => ({
	resolveRepoLocation: () => ({ cwd: "C:/git/app" }),
}));
const branchStart = vi.hoisted(() => vi.fn());
vi.mock("../worktree/resolveBranchStart", () => ({
	resolveBranchStart: branchStart,
}));

type Msg = Record<string, unknown>;

function viewer() {
	const received: Msg[] = [];
	const client: SessionClient = { send: (d) => received.push(JSON.parse(d)) };
	const lastSessions = () =>
		(received.filter((m) => m.type === "sessions").at(-1)?.sessions ?? []) as {
			id: string;
			node?: string;
		}[];
	return { client, received, lastSessions };
}

function addSession(manager: SessionManager, id: string): void {
	manager.update((sessions) => {
		sessions.set(
			id,
			makeSession({
				id,
				name: `s${id}`,
				status: "running",
				pty: makePty().pty,
			}),
		);
		return true;
	});
}

const peers = new Map<string, InProcessPeer>();
const bridge = inProcessTransport(peers, (name) => {
	helloName.current = name;
});

function node(name: string, links: LinkSpec[] = []) {
	const manager = new SessionManager();
	manager.links.configure({
		specs: () => links,
		localNode: () => name,
		transport: bridge.transport,
		reconnectMs: 5,
		blockedRetryMs: 20,
		createTimeoutMs: 200,
	});
	peers.set(`http://${name}`, { name, manager });
	return manager;
}

const WINDOWS = { name: "pc-windows", url: "http://pc-windows" };
const WSL = { name: "pc-wsl", url: "http://pc-wsl" };

afterEach(() => {
	for (const peer of peers.values()) peer.manager.links.dispose();
	peers.clear();
});

describe("two linked nodes", () => {
	it("merges the peer's sessions namespaced once with a node tag", async () => {
		const wsl = node("pc-wsl", [WINDOWS]);
		const windows = node("pc-windows");
		addSession(wsl, "1");
		addSession(windows, "3");
		const view = viewer();
		wsl.addClient(view.client);

		wsl.links.reload();

		await vi.waitFor(() =>
			expect(view.lastSessions()).toEqual([
				expect.objectContaining({ id: "1" }),
				expect.objectContaining({ id: "pc-windows:3", node: "pc-windows" }),
			]),
		);
	});

	it("carries a peer server's Tailscale address once assist run reports it", async () => {
		const mac = node("mac", [WSL]);
		const wsl = node("pc-wsl");
		addSession(wsl, "3");
		const view = viewer();
		mac.addClient(view.client);
		mac.links.reload();
		await vi.waitFor(() => expect(view.lastSessions()).toHaveLength(1));

		(wsl.session("3") as Session).commandType = "run";
		dispatchMessage({ send: vi.fn() }, wsl, {
			type: "tailscale-url",
			sessionId: "3",
			url: "http://pc.ts.net:4173",
		});

		await vi.waitFor(() =>
			expect(view.lastSessions()).toEqual([
				expect.objectContaining({
					id: "pc-wsl:3",
					tailscaleUrl: "http://pc.ts.net:4173",
				}),
			]),
		);
	});

	it("routes input for a namespaced id to the owning node's native id", async () => {
		const wsl = node("pc-wsl", [WINDOWS]);
		const windows = node("pc-windows");
		addSession(windows, "3");
		const write = vi.spyOn(windows.io, "write");
		const view = viewer();
		wsl.addClient(view.client);
		wsl.links.reload();
		await vi.waitFor(() => expect(view.lastSessions()).toHaveLength(1));

		dispatchMessage(view.client, wsl, {
			type: "input",
			sessionId: "pc-windows:3",
			data: "hi",
			viewerId: "tab-1",
		});

		expect(write).toHaveBeenCalledWith("3", "hi", {
			viewerId: "tab-1",
			viewerNode: "pc-wsl",
		});
	});

	it.each([
		["restart", {}, false],
		["start-over", {}, false],
		["restart", { keepYolo: true }, true],
		["start-over", { keepYolo: true }, true],
	])(
		"applies a %s with %j to a peer session's yolo",
		async (type, extra, yolo) => {
			const wsl = node("pc-wsl", [WINDOWS]);
			const windows = node("pc-windows");
			addSession(windows, "3");
			const session = windows.session("3");
			if (!session) throw new Error("peer session missing");
			Object.assign(session, { yolo: true, claudeSessionId: "c1" });
			const view = viewer();
			wsl.addClient(view.client);
			wsl.links.reload();
			await vi.waitFor(() => expect(view.lastSessions()).toHaveLength(1));

			dispatchMessage(view.client, wsl, {
				type,
				sessionId: "pc-windows:3",
				requestId: "r1",
				...extra,
			});

			await vi.waitFor(() =>
				expect(view.received).toContainEqual({
					type: "restart-result",
					requestId: "r1",
					ok: true,
				}),
			);
			expect(session.yolo).toBe(yolo);
		},
	);

	it("returns a peer session's context breakdown to the requester", async () => {
		const wsl = node("pc-wsl", [WINDOWS]);
		const windows = node("pc-windows");
		addSession(windows, "3");
		const breakdown = makeContextBreakdown();
		const session = windows.session("3");
		if (session?.pty)
			session.pty.sdk = {
				onEvent: vi.fn(),
				send: vi.fn(),
				interrupt: vi.fn(),
				dequeue: vi.fn(() => false),
				readContext: async () => breakdown,
			};
		const view = viewer();
		wsl.addClient(view.client);
		wsl.links.reload();
		await vi.waitFor(() => expect(view.lastSessions()).toHaveLength(1));

		dispatchMessage(view.client, wsl, {
			type: "read-context",
			sessionId: "pc-windows:3",
			requestId: "r1",
		});

		await vi.waitFor(() =>
			expect(view.received).toContainEqual({
				type: "context-breakdown",
				requestId: "r1",
				ok: true,
				breakdown,
			}),
		);
	});

	it("raises a peer session's browser prompt and returns the outcome", async () => {
		const wsl = node("pc-wsl", [WINDOWS]);
		const windows = node("pc-windows");
		addSession(windows, "3");
		const view = viewer();
		wsl.addClient(view.client);
		wsl.links.reload();
		await vi.waitFor(() => expect(view.lastSessions()).toHaveLength(1));
		const command: SessionClient = {
			send: (data) => {
				const { type, requestId } = JSON.parse(data);
				if (type === "raise-browser-prompt")
					dispatchMessage(command, windows, {
						type: "browser-prompt-raised",
						requestId,
						ok: false,
						reason: "no luck",
					});
			},
		};
		dispatchMessage(command, windows, {
			type: "browser-prompt",
			sessionId: "3",
			wants: "take screenshots",
		});

		dispatchMessage(view.client, wsl, {
			type: "show-browser-prompt",
			sessionId: "pc-windows:3",
			requestId: "r1",
		});

		await vi.waitFor(() =>
			expect(view.received).toContainEqual({
				type: "browser-prompt-shown",
				requestId: "r1",
				ok: false,
				reason: "no luck",
			}),
		);
	});

	it("answers a peer session's browser request from the viewer's pane", async () => {
		const wsl = node("pc-wsl", [WINDOWS]);
		const windows = node("pc-windows");
		addSession(windows, "3");
		const view = viewer();
		wsl.addClient(view.client);
		wsl.links.reload();
		await vi.waitFor(() => expect(view.lastSessions()).toHaveLength(1));
		const command = viewer();
		dispatchMessage(command.client, windows, {
			type: "pr-preview",
			sessionId: "3",
			requestId: "r1",
			title: "Let assist act on unsplash.com?",
			body: "{}",
			prNumber: null,
			kind: "browser-request",
			previewKey: "r1",
		});
		await vi.waitFor(() =>
			expect(view.lastSessions()[0]).toMatchObject({
				openPreviews: [{ requestId: "r1", kind: "browser-request" }],
			}),
		);

		dispatchMessage(view.client, wsl, {
			type: "pr-decision",
			sessionId: "pc-windows:3",
			requestId: "r1",
			decision: "approve",
			answers: { browserAnswer: "allow" },
		});

		await vi.waitFor(() =>
			expect(command.received).toContainEqual(
				expect.objectContaining({
					type: "pr-decision",
					requestId: "r1",
					answers: { browserAnswer: "allow" },
				}),
			),
		);
	});

	it("names the viewer's node and releases it when the viewer disconnects", async () => {
		const wsl = node("pc-wsl", [WINDOWS]);
		const windows = node("pc-windows");
		addSession(windows, "3");
		const view = viewer();
		wsl.addClient(view.client);
		wsl.links.reload();
		await vi.waitFor(() => expect(view.lastSessions()).toHaveLength(1));
		const owned = () => windows.localSessions()[0];

		dispatchMessage(view.client, wsl, {
			type: "input",
			sessionId: "pc-windows:3",
			data: "hi",
			viewerId: "tab-1",
		});
		await vi.waitFor(() =>
			expect(owned()).toMatchObject({
				activeViewer: "tab-1",
				activeViewerNode: "pc-wsl",
			}),
		);

		wsl.removeClient(view.client);

		await vi.waitFor(() => expect(owned().activeViewer).toBeUndefined());
		expect(owned().activeViewerNode).toBeUndefined();
	});

	it("logs a forwarded launch's traceId on both nodes", async () => {
		const wsl = node("pc-wsl", [WINDOWS]);
		node("pc-windows");
		const route = messageHandlers.create;
		const create = vi
			.spyOn(messageHandlers, "create")
			.mockImplementation((client, manager, data) => {
				if (data.node) route(client, manager, data);
			});
		const view = viewer();
		wsl.addClient(view.client);
		wsl.links.reload();
		await vi.waitFor(() =>
			expect(wsl.links.nodes().links[0].state).toBe("connected"),
		);

		dispatchMessage(view.client, wsl, {
			type: "create",
			node: "pc-windows",
			prompt: "x",
		});

		const forwarded = create.mock.lastCall?.[2] as Msg;
		expect(forwarded.traceId).toEqual(expect.any(String));
		const logged = vi.mocked(daemonLog).mock.calls.map((c) => c[0]);
		expect(logged).toEqual(
			expect.arrayContaining([
				expect.stringMatching(
					new RegExp(
						`^link pc-windows ws: routing create .*trace=${forwarded.traceId}$`,
					),
				),
				expect.stringMatching(
					new RegExp(`^linked create received .*trace=${forwarded.traceId}$`),
				),
			]),
		);
		create.mockRestore();
	});

	it("keeps autoApprove on a forwarded assist launch", async () => {
		const wsl = node("pc-wsl", [WINDOWS]);
		node("pc-windows");
		const route = messageHandlers["create-assist"];
		const create = vi
			.spyOn(messageHandlers, "create-assist")
			.mockImplementation((client, manager, data) => {
				if (data.node) route(client, manager, data);
			});
		const view = viewer();
		wsl.addClient(view.client);
		wsl.links.reload();
		await vi.waitFor(() =>
			expect(wsl.links.nodes().links[0].state).toBe("connected"),
		);

		dispatchMessage(view.client, wsl, {
			type: "create-assist",
			node: "pc-windows",
			assistArgs: ["draft", "--once"],
			autoApprove: true,
		});

		const forwarded = create.mock.lastCall?.[2] as Msg;
		expect(forwarded.node).toBeUndefined();
		expect(forwarded.autoApprove).toBe(true);
		create.mockRestore();
	});

	describe("a branch in a repo pinned to the peer", () => {
		async function linked() {
			const wsl = node("pc-wsl", [WINDOWS]);
			const windows = node("pc-windows");
			const view = viewer();
			wsl.addClient(view.client);
			wsl.links.reload();
			await vi.waitFor(() =>
				expect(wsl.links.nodes().links[0].state).toBe("connected"),
			);
			const send = (data: Msg) =>
				dispatchMessage(view.client, wsl, {
					cwd: "/git/pinned",
					branch: "feat/x",
					...data,
				});
			return { windows, view, send };
		}

		it("is resolved in the peer's clone", async () => {
			branchStart.mockResolvedValue({ kind: "held", path: "C:/git/app-3" });
			const { view, send } = await linked();

			send({ type: "resolve-branch" });

			await vi.waitFor(() =>
				expect(view.received).toContainEqual(
					expect.objectContaining({
						type: "branch-resolved",
						start: { kind: "held", path: "C:/git/app-3" },
						node: "pc-windows",
					}),
				),
			);
			expect(branchStart).toHaveBeenCalledWith("C:/git/app", "feat/x", {
				fetch: true,
			});
		});

		it("is resolved, and started on, in the named node's clone", async () => {
			branchStart.mockResolvedValue({ kind: "new" });
			const { windows, view, send } = await linked();
			const spawn = vi.spyOn(windows, "spawn").mockReturnValue("5");
			const picked = { node: "pc-windows", cwd: "D:/other/app" };

			send({ type: "resolve-branch", ...picked });
			await vi.waitFor(() =>
				expect(view.received).toContainEqual(
					expect.objectContaining({ type: "branch-resolved" }),
				),
			);
			expect(branchStart).toHaveBeenLastCalledWith("D:/other/app", "feat/x", {
				fetch: true,
			});

			send({ type: "create", prompt: "go", ...picked });
			await vi.waitFor(() =>
				expect(spawn).toHaveBeenCalledWith(
					expect.objectContaining({ cwd: "D:/other/app", branch: "feat/x" }),
					expect.anything(),
				),
			);
		});

		it("returns the peer's refusal", async () => {
			branchStart.mockRejectedValue(new Error("Unknown branch"));
			const { view, send } = await linked();

			send({ type: "resolve-branch" });

			await vi.waitFor(() =>
				expect(view.received).toContainEqual(
					expect.objectContaining({
						type: "error",
						message: "Unknown branch",
						requestType: "resolve-branch",
					}),
				),
			);
		});

		it("starts in the peer's worktree holding it", async () => {
			branchStart.mockResolvedValue({ kind: "held", path: "C:/git/app-3" });
			const { windows, send } = await linked();
			const spawn = vi.spyOn(windows, "spawn").mockReturnValue("5");

			send({ type: "create", prompt: "go" });

			await vi.waitFor(() =>
				expect(spawn).toHaveBeenCalledWith(
					expect.objectContaining({
						prompt: "go",
						cwd: "C:/git/app-3",
						inPlace: true,
					}),
					expect.anything(),
				),
			);
		});
	});

	it("reads a linked session's scrollback over the link", async () => {
		const wsl = node("pc-wsl", [WINDOWS]);
		const windows = node("pc-windows");
		addSession(windows, "3");
		windows.update((sessions) => {
			(sessions.get("3") as { scrollback: string }).scrollback = "hello\n";
			return false;
		});
		const view = viewer();
		wsl.links.reload();
		await vi.waitFor(() =>
			expect(wsl.links.nodes().links[0].state).toBe("connected"),
		);

		dispatchMessage(view.client, wsl, {
			type: "output",
			sessionId: "pc-windows:3",
			requestId: "r1",
		});

		await vi.waitFor(() =>
			expect(view.received).toContainEqual({
				type: "session-output",
				sessionId: "pc-windows:3",
				scrollback: "hello\n",
				requestId: "r1",
			}),
		);
	});

	it("forwards a linked history session's fetch-transcript and relays the reply to the requester", async () => {
		const wsl = node("pc-wsl", [WINDOWS]);
		node("pc-windows");
		const route = messageHandlers["fetch-transcript"];
		const fetch = vi
			.spyOn(messageHandlers, "fetch-transcript")
			.mockImplementation((client, manager, data) =>
				route(client, manager, data),
			);
		const view = viewer();
		const other = viewer();
		wsl.addClient(other.client);
		wsl.links.reload();
		await vi.waitFor(() =>
			expect(wsl.links.nodes().links[0].state).toBe("connected"),
		);

		dispatchMessage(view.client, wsl, {
			type: "fetch-transcript",
			sessionId: "h1",
			node: "pc-windows",
		});

		await vi.waitFor(() =>
			expect(view.received).toContainEqual({
				type: "transcript",
				sessionId: "h1",
				messages: [{ role: "user", text: "t-h1" }],
				requestId: expect.any(String),
			}),
		);
		expect(fetch.mock.calls.map((c) => c[2])).toContainEqual({
			type: "fetch-transcript",
			sessionId: "h1",
			requestId: expect.any(String),
		});
		expect(other.received).not.toContainEqual(
			expect.objectContaining({ type: "transcript" }),
		);
		fetch.mockRestore();
	});

	it.each([
		["an unknown node", "pc-mac:1", "pc-mac is not a linked node"],
		["a disconnected link", "pc-windows:3", "pc-windows link is"],
	])("names the link state when reading from %s", (_, sessionId, reason) => {
		const wsl = node("pc-wsl", [{ name: "pc-windows", url: "http://gone" }]);
		const view = viewer();
		wsl.links.reload();

		dispatchMessage(view.client, wsl, { type: "output", sessionId });

		expect(view.received).toEqual([
			{
				type: "session-output",
				sessionId,
				error: expect.stringContaining(reason),
			},
		]);
	});

	it.each([
		["type-prompt", "typePrompt", "Sent to assist session 3"],
		["type-keys", "typeKeys", "Sent keys to assist session 3"],
	] as const)(
		"forwards %s for a linked id and relays the result to the requester",
		async (type, method, message) => {
			const wsl = node("pc-wsl", [WINDOWS]);
			const windows = node("pc-windows");
			addSession(windows, "3");
			const typed = vi.spyOn(windows.io, method);
			const view = viewer();
			wsl.links.reload();
			await vi.waitFor(() =>
				expect(wsl.links.nodes().links[0].state).toBe("connected"),
			);

			dispatchMessage(view.client, wsl, {
				type,
				sessionId: "pc-windows:3",
				text: "1\r",
				requestId: "r1",
			});

			await vi.waitFor(() =>
				expect(view.received).toContainEqual({
					type: "type-prompt-result",
					ok: true,
					message,
					requestId: "r1",
				}),
			);
			expect(typed).toHaveBeenCalledWith("3", "1\r");
		},
	);

	it("refuses to type into a session on a disconnected link, naming its state", () => {
		const wsl = node("pc-wsl", [{ name: "pc-windows", url: "http://gone" }]);
		const view = viewer();
		wsl.links.reload();

		dispatchMessage(view.client, wsl, {
			type: "type-prompt",
			sessionId: "pc-windows:3",
			text: "hi",
			requestId: "r1",
		});

		expect(view.received).toEqual([
			{
				type: "type-prompt-result",
				ok: false,
				message: expect.stringContaining(
					"Cannot reach session pc-windows:3: pc-windows link is",
				),
				requestId: "r1",
			},
		]);
	});

	it("never re-exports linked sessions under symmetric linking", async () => {
		const wsl = node("pc-wsl", [WINDOWS]);
		const windows = node("pc-windows", [WSL]);
		addSession(wsl, "1");
		addSession(windows, "3");
		const wslView = viewer();
		const windowsView = viewer();
		wsl.addClient(wslView.client);
		windows.addClient(windowsView.client);

		wsl.links.reload();
		windows.links.reload();

		await vi.waitFor(() => {
			expect(wslView.lastSessions().map((s) => s.id)).toEqual([
				"1",
				"pc-windows:3",
			]);
			expect(windowsView.lastSessions().map((s) => s.id)).toEqual([
				"3",
				"pc-wsl:1",
			]);
		});
	});

	it("relays a peer's limits to local viewers without echoing them back", async () => {
		const wsl = node("pc-wsl", [WINDOWS]);
		const windows = node("pc-windows", [WSL]);
		const wslView = viewer();
		const windowsView = viewer();
		wsl.addClient(wslView.client);
		windows.addClient(windowsView.client);
		wsl.links.reload();
		windows.links.reload();
		await vi.waitFor(() => {
			expect(wsl.links.nodes().links[0].state).toBe("connected");
			expect(windows.links.nodes().links[0].state).toBe("connected");
		});
		const rateLimits = { five_hour: { used_percentage: 40, resets_at: 100 } };
		const limits = (v: ReturnType<typeof viewer>) =>
			v.received.filter((m) => m.type === "limits");

		broadcast(windows.clients, { type: "limits", rateLimits });

		await vi.waitFor(() =>
			expect(limits(wslView)).toEqual([{ type: "limits", rateLimits }]),
		);
		await new Promise((resolve) => setTimeout(resolve, 20));
		expect(limits(windowsView)).toHaveLength(1);
	});

	it("drops the peer's cards on disconnect and restores them on reconnect", async () => {
		const wsl = node("pc-wsl", [WINDOWS]);
		const windows = node("pc-windows");
		addSession(windows, "3");
		const view = viewer();
		wsl.addClient(view.client);
		wsl.links.reload();
		await vi.waitFor(() => expect(view.lastSessions()).toHaveLength(1));

		bridge.dropAll("code 1006");

		expect(view.lastSessions()).toEqual([]);
		await vi.waitFor(() =>
			expect(view.lastSessions()).toEqual([
				expect.objectContaining({ id: "pc-windows:3" }),
			]),
		);
	});

	it("stays connected to a peer on another app version without restarting it", async () => {
		const wsl = node("pc-wsl", [WINDOWS]);
		const windows = node("pc-windows");
		(peers.get(WINDOWS.url) as InProcessPeer).reportVersion = "0.0.1";
		addSession(windows, "3");
		const view = viewer();
		wsl.addClient(view.client);

		wsl.links.reload();

		await vi.waitFor(() =>
			expect(view.lastSessions()).toEqual([
				expect.objectContaining({ id: "pc-windows:3" }),
			]),
		);
		expect(wsl.links.nodes().links[0]).toMatchObject({
			state: "connected",
			peerVersion: "0.0.1",
			protocol: PROTOCOL_VERSION,
		});
		expect(view.received).not.toContainEqual(
			expect.objectContaining({ type: "error" }),
		);
	});

	it.each([
		["a newer", { protocol: PROTOCOL_VERSION + 3 }, PROTOCOL_VERSION],
		[
			"an older",
			{ protocol: MIN_PROTOCOL_VERSION, minProtocol: MIN_PROTOCOL_VERSION },
			MIN_PROTOCOL_VERSION,
		],
	])(
		"links to %s peer at the highest shared protocol",
		async (_, hello, expected) => {
			const wsl = node("pc-wsl", [WINDOWS]);
			node("pc-windows");
			(peers.get(WINDOWS.url) as InProcessPeer).helloExtra = hello;

			wsl.links.reload();

			await vi.waitFor(() =>
				expect(wsl.links.nodes().links[0]).toMatchObject({
					state: "connected",
					protocol: expected,
				}),
			);
		},
	);

	it.each([
		["update pc-windows", { protocol: 0, minProtocol: 0 }],
		[
			"update this node",
			{
				protocol: PROTOCOL_VERSION + 2,
				minProtocol: PROTOCOL_VERSION + 1,
			},
		],
	])(
		"blocks without overlapping ranges and says to %s",
		async (advice, hello) => {
			const wsl = node("pc-wsl", [WINDOWS]);
			node("pc-windows");
			(peers.get(WINDOWS.url) as InProcessPeer).helloExtra = hello;
			const view = viewer();
			wsl.addClient(view.client);

			wsl.links.reload();

			await vi.waitFor(() =>
				expect(wsl.links.nodes().links[0].state).toBe("version-blocked"),
			);
			dispatchMessage(view.client, wsl, {
				type: "create",
				node: "pc-windows",
				prompt: "x",
			});
			expect(view.received.at(-1)).toEqual({
				type: "error",
				requestType: "create",
				message: expect.stringContaining(advice),
			});
		},
	);

	it("reconnects a blocked link once the peer's range overlaps", async () => {
		const wsl = node("pc-wsl", [WINDOWS]);
		node("pc-windows");
		const peer = peers.get(WINDOWS.url) as InProcessPeer;
		peer.helloExtra = { protocol: 0, minProtocol: 0 };

		wsl.links.reload();

		await vi.waitFor(() =>
			expect(wsl.links.nodes().links[0].state).toBe("version-blocked"),
		);
		peer.helloExtra = undefined;
		await vi.waitFor(() =>
			expect(wsl.links.nodes().links[0]).toMatchObject({
				state: "connected",
				error: undefined,
			}),
		);
	});

	it("pushes a blocked peer's new version to viewers while it stays blocked", async () => {
		const wsl = node("pc-wsl", [WINDOWS]);
		node("pc-windows");
		const peer = peers.get(WINDOWS.url) as InProcessPeer;
		peer.helloExtra = { protocol: 0, minProtocol: 0 };
		peer.reportVersion = "0.0.1";
		const view = viewer();
		wsl.addClient(view.client);

		wsl.links.reload();

		await vi.waitFor(() =>
			expect(wsl.links.nodes().links[0].state).toBe("version-blocked"),
		);
		peer.reportVersion = "0.0.2";
		await vi.waitFor(() =>
			expect(
				view.received.filter((m) => m.type === "nodes").at(-1),
			).toMatchObject({
				links: [{ state: "version-blocked", peerVersion: "0.0.2" }],
			}),
		);
	});

	it("clears a blocked link on reload-links", async () => {
		const wsl = node("pc-wsl", [WINDOWS]);
		node("pc-windows");
		const peer = peers.get(WINDOWS.url) as InProcessPeer;
		peer.helloExtra = { protocol: 0, minProtocol: 0 };
		wsl.links.configure({
			specs: () => [WINDOWS],
			localNode: () => "pc-wsl",
			transport: bridge.transport,
			reconnectMs: 5,
		});

		wsl.links.reload();

		await vi.waitFor(() =>
			expect(wsl.links.nodes().links[0].state).toBe("version-blocked"),
		);
		peer.helloExtra = undefined;
		wsl.links.reload();
		await vi.waitFor(() =>
			expect(wsl.links.nodes().links[0].state).toBe("connected"),
		);
	});

	it("pushes history with the peer's sessions once the link connects", async () => {
		const wsl = node("pc-wsl", [WINDOWS]);
		node("pc-windows");
		const view = viewer();
		wsl.addClient(view.client);

		wsl.links.reload();

		await vi.waitFor(() =>
			expect(
				view.received.filter((m) => m.type === "history").at(-1)?.sessions,
			).toEqual([
				expect.objectContaining({ sessionId: "h1" }),
				expect.objectContaining({ sessionId: "h1", node: "pc-windows" }),
			]),
		);
	});
});

describe("a peer speaking a newer dialect", () => {
	async function connected() {
		const wsl = node("pc-wsl", [WINDOWS]);
		const windows = node("pc-windows");
		const view = viewer();
		wsl.addClient(view.client);
		wsl.links.reload();
		await vi.waitFor(() =>
			expect(wsl.links.nodes().links[0].state).toBe("connected"),
		);
		return { wsl, windows, view };
	}

	const logged = () => vi.mocked(daemonLog).mock.calls.map((c) => c[0]);

	it("stays connected and logs an unknown message type once", async () => {
		const { wsl, windows, view } = await connected();

		broadcast(windows.clients, { type: "future-type", payload: 1 });
		broadcast(windows.clients, { type: "future-type", payload: 2 });
		addSession(windows, "3");

		await vi.waitFor(() => expect(view.lastSessions()).toHaveLength(1));
		expect(wsl.links.nodes().links[0].state).toBe("connected");
		expect(
			logged().filter(
				(line) =>
					line ===
					"link pc-windows ws: ignoring unrecognised message type future-type (logged once)",
			),
		).toHaveLength(1);
	});

	it("relays a message carrying an extra field", async () => {
		const { windows, view } = await connected();

		broadcast(windows.clients, {
			type: "output",
			sessionId: "3",
			data: "hi",
			futureField: true,
		});

		await vi.waitFor(() =>
			expect(view.received).toContainEqual(
				expect.objectContaining({
					type: "output",
					sessionId: "pc-windows:3",
					data: "hi",
				}),
			),
		);
	});

	it("accepts a hello carrying an extra field and logs it", async () => {
		const wsl = node("pc-wsl", [WINDOWS]);
		node("pc-windows");
		(peers.get(WINDOWS.url) as InProcessPeer).helloExtra = {
			protocols: [2, 3],
		};

		wsl.links.reload();

		await vi.waitFor(() =>
			expect(wsl.links.nodes().links[0].state).toBe("connected"),
		);
		expect(logged()).toContainEqual(
			expect.stringMatching(
				/^link pc-windows ws: hello ok .*; ignoring unrecognised fields protocols$/,
			),
		);
	});

	it("ignores an unknown message type from a client without erroring", async () => {
		const { wsl, windows, view } = await connected();

		dispatchMessage(view.client, wsl, {
			type: "future-request",
			sessionId: "pc-windows:3",
		});
		addSession(windows, "3");

		await vi.waitFor(() => expect(view.lastSessions()).toHaveLength(1));
		expect(wsl.links.nodes().links[0].state).toBe("connected");
		expect(view.received).not.toContainEqual(
			expect.objectContaining({ type: "error" }),
		);
	});
});

describe("a Mac linked to both PC nodes with a reverse link", () => {
	it("merges both PC nodes and loops nothing back", async () => {
		const mac = node("mac", [WSL, WINDOWS]);
		const wsl = node("pc-wsl", [WINDOWS, { name: "mac", url: "http://mac" }]);
		const windows = node("pc-windows");
		addSession(mac, "1");
		addSession(wsl, "2");
		addSession(windows, "3");
		const macView = viewer();
		const wslView = viewer();
		mac.addClient(macView.client);
		wsl.addClient(wslView.client);

		mac.links.reload();
		wsl.links.reload();

		const ids = (view: ReturnType<typeof viewer>) =>
			view
				.lastSessions()
				.map((s) => s.id)
				.sort();
		await vi.waitFor(() => {
			expect(ids(macView)).toEqual(["1", "pc-windows:3", "pc-wsl:2"]);
			expect(ids(wslView)).toEqual(["2", "mac:1", "pc-windows:3"]);
		});
		const settled = macView.received.length + wslView.received.length;
		await new Promise((resolve) => setTimeout(resolve, 50));
		expect(macView.received.length + wslView.received.length).toBe(settled);
	});

	it("relays a viewed node's user activity to that peer only, which holds its auto-restart without re-relaying", async () => {
		const mac = node("mac", [WSL, WINDOWS]);
		const wsl = node("pc-wsl", [WINDOWS, { name: "mac", url: "http://mac" }]);
		const windows = node("pc-windows");
		const macView = viewer();
		mac.addClient(macView.client);
		mac.links.reload();
		wsl.links.reload();
		await vi.waitFor(() =>
			expect(mac.links.nodes().links.map((l) => l.state)).toEqual([
				"connected",
				"connected",
			]),
		);

		dispatchMessage(macView.client, mac, {
			type: "user-activity",
			nodes: ["pc-wsl"],
		});

		await vi.waitFor(() =>
			expect(wsl.clients.userActivity.get()).toEqual(expect.any(Number)),
		);
		expect(mac.clients.userActivity.get()).toEqual(expect.any(Number));
		await new Promise((resolve) => setTimeout(resolve, 20));
		expect(windows.clients.userActivity.get()).toBeUndefined();

		const wslView = viewer();
		wsl.addClient(wslView.client);
		const lastUserActivityAt = wslView.received.find(
			(m) => m.type === "sessions",
		)?.lastUserActivityAt as number;
		expect(
			autoRestartBlocker(
				{
					restart: ["daemon"],
					buildPending: false,
					loop,
					sessions: [],
					lastUserActivityAt,
				},
				Date.now(),
			),
		).toBe("you're active · restarting 2m after you stop");
		expect(
			autoRestartBlocker(
				{
					restart: ["daemon"],
					buildPending: false,
					loop,
					sessions: [],
					lastUserActivityAt,
				},
				lastUserActivityAt + 2 * 60_000,
			),
		).toBeUndefined();
	});
});
