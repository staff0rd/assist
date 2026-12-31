import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makePty } from "../../../../test/mothers/makePty";
import { makeSession } from "../../../../test/mothers/makeSession";
import type { SessionClient } from "../broadcast";
import { daemonLog } from "../daemonLog";
import { dispatchMessage } from "../dispatchMessage";
import type { InProcessPeer } from "../links/inProcessClient";
import { inProcessTransport } from "../links/inProcessTransport";
import type { LinkSpec } from "../links/LinkStatus";
import { SessionManager } from "../SessionManager";

const helloName = vi.hoisted(() => ({ current: "pc-wsl" }));
const showNotification = vi.hoisted(() => vi.fn(() => true));

vi.mock("../../shared/resolveNodeName", () => ({
	resolveNodeName: () => helloName.current,
}));
vi.mock("../../../notify/showNotification", () => ({ showNotification }));
vi.mock("../loadPersistedSessions", () => ({
	loadPersistedSessions: vi.fn(() => []),
	persistLiveSessions: vi.fn(),
}));
vi.mock("../loadActiveSelection", () => ({
	loadActiveSelection: vi.fn(() => ({})),
	saveActiveSelection: vi.fn(),
}));
vi.mock("../../shared/discoverSessions", () => ({
	discoverSessions: async () => [],
}));
vi.mock("../daemonLog", () => ({
	daemonLog: vi.fn(),
	relayDaemonLog: vi.fn(),
	recentDaemonLogLines: () => [],
}));

type Msg = Record<string, unknown>;

const PIN = "042";

function cli() {
	const received: Msg[] = [];
	const client: SessionClient = { send: (d) => received.push(JSON.parse(d)) };
	const reply = (type: string) => received.find((m) => m.type === type);
	return { client, received, reply };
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

async function linkedPair(viewerNode?: string) {
	const wsl = node("pc-wsl", [WINDOWS]);
	const windows = node("pc-windows");
	windows.update((sessions) => {
		sessions.set(
			"3",
			makeSession({
				id: "3",
				name: "s3",
				status: "running",
				pty: makePty().pty,
				activeViewer: viewerNode ? "tab-1" : undefined,
				activeViewerNode: viewerNode,
			}),
		);
		return true;
	});
	helloName.current = "pc-wsl";
	wsl.links.reload();
	await vi.waitFor(() =>
		expect(wsl.links.nodes().links[0].state).toBe("connected"),
	);
	return { wsl, windows };
}

function notifyPin(manager: SessionManager, requestId = "n1") {
	const session = cli();
	dispatchMessage(session.client, manager, {
		type: "notify-pin",
		sessionId: "3",
		requestId,
		area: "docs",
		pin: PIN,
		title: "assist docs unlock: a1 Story (phase 1)",
		message: `Pin ${PIN} — run: assist docs confirm ${PIN}`,
	});
	return session;
}

function loggedLines(): string[] {
	return vi.mocked(daemonLog).mock.calls.map((c) => String(c[0]));
}

beforeEach(() => {
	showNotification.mockReturnValue(true);
});

afterEach(() => {
	for (const peer of peers.values()) peer.manager.links.dispose();
	peers.clear();
	vi.clearAllMocks();
});

describe("PIN relay between linked nodes", () => {
	it("shows the PIN on the viewer's node", async () => {
		const { windows } = await linkedPair("pc-wsl");

		const session = notifyPin(windows);
		await vi.waitFor(() =>
			expect(session.reply("notify-pin-result")).toEqual({
				type: "notify-pin-result",
				requestId: "n1",
				node: "pc-wsl",
				rule: "active-viewer",
				shown: true,
			}),
		);
		expect(showNotification).toHaveBeenCalledOnce();
		expect(showNotification).toHaveBeenCalledWith({
			title: expect.stringContaining("assist docs unlock"),
			message: expect.stringContaining(PIN),
		});
		expect(loggedLines().some((line) => line.includes(PIN))).toBe(false);
	});

	it("notifies locally with no active viewer and no dashboard open", async () => {
		const { windows } = await linkedPair();

		const session = notifyPin(windows);

		expect(session.reply("notify-pin-result")).toEqual({
			type: "notify-pin-result",
			requestId: "n1",
			node: "pc-windows",
			rule: "local",
			shown: false,
		});
		expect(showNotification).not.toHaveBeenCalled();
	});

	it("notifies locally when the session is controlled from its own node", async () => {
		const { windows } = await linkedPair("pc-windows");

		const session = notifyPin(windows);

		expect(session.reply("notify-pin-result")).toMatchObject({
			node: "pc-windows",
			rule: "active-viewer",
			shown: false,
		});
		expect(showNotification).not.toHaveBeenCalled();
	});

	it("falls back to local when the viewer's node cannot show the PIN", async () => {
		const { windows } = await linkedPair("pc-wsl");
		showNotification.mockReturnValue(false);

		const session = notifyPin(windows);

		await vi.waitFor(() =>
			expect(session.reply("notify-pin-result")).toEqual({
				type: "notify-pin-result",
				requestId: "n1",
				node: "pc-windows",
				rule: "local",
				shown: false,
			}),
		);
	});
});

describe("PIN routing by the last-used dashboard", () => {
	const settle = () => new Promise((resolve) => setTimeout(resolve, 10));

	async function openDashboard(manager: SessionManager) {
		const dashboard = cli();
		manager.addClient(dashboard.client);
		dispatchMessage(dashboard.client, manager, { type: "dashboard-opened" });
		dispatchMessage(dashboard.client, manager, { type: "user-activity" });
		await settle();
		return dashboard;
	}

	async function result(session: ReturnType<typeof cli>) {
		await vi.waitFor(() =>
			expect(session.reply("notify-pin-result")).toBeDefined(),
		);
		return session.reply("notify-pin-result");
	}

	it("shows the PIN on the linked node whose dashboard was used last", async () => {
		const { wsl, windows } = await linkedPair();
		const here = await openDashboard(windows);
		const there = await openDashboard(wsl);

		expect(await result(notifyPin(windows))).toEqual({
			type: "notify-pin-result",
			requestId: "n1",
			node: "pc-wsl",
			rule: "last-used-dashboard",
			shown: true,
		});
		expect(showNotification).toHaveBeenCalledOnce();
		expect(loggedLines()).toContainEqual(
			expect.stringContaining("to pc-wsl (last-used-dashboard)"),
		);
		expect(loggedLines().join("\n")).not.toContain(PIN);
		expect(JSON.stringify([here.received, there.received])).not.toContain(PIN);
	});

	it("reaches the dashboard's node over a link only the session's node opened", async () => {
		const { wsl, windows } = await linkedPair();
		wsl.update((sessions) => {
			sessions.set(
				"3",
				makeSession({ id: "3", status: "running", pty: makePty().pty }),
			);
			return true;
		});
		await openDashboard(windows);

		expect(await result(notifyPin(wsl))).toMatchObject({
			node: "pc-windows",
			rule: "last-used-dashboard",
			shown: true,
		});
		expect(showNotification).toHaveBeenCalledOnce();
		expect(loggedLines().join("\n")).not.toContain(PIN);
	});

	it("ignores show-pin from a client that is not a linked node", async () => {
		const { windows } = await linkedPair();

		dispatchMessage(cli().client, windows, {
			type: "show-pin",
			area: "docs",
			title: "t",
			message: "m",
		});

		expect(showNotification).not.toHaveBeenCalled();
	});

	it("notifies locally when this node's dashboard was used last", async () => {
		const { wsl, windows } = await linkedPair();
		await openDashboard(wsl);
		await openDashboard(windows);

		expect(await result(notifyPin(windows))).toMatchObject({
			node: "pc-windows",
			rule: "last-used-dashboard",
			shown: false,
		});
		expect(showNotification).not.toHaveBeenCalled();
	});

	it("prefers the active viewer's node to a more recently used dashboard", async () => {
		const { wsl, windows } = await linkedPair("pc-windows");
		await openDashboard(wsl);

		expect(await result(notifyPin(windows))).toMatchObject({
			node: "pc-windows",
			rule: "active-viewer",
			shown: false,
		});
		expect(showNotification).not.toHaveBeenCalled();
	});

	it("falls back to local when the dashboard's node does not confirm", async () => {
		const { wsl, windows } = await linkedPair();
		await openDashboard(wsl);
		showNotification.mockReturnValue(false);

		expect(await result(notifyPin(windows))).toMatchObject({
			node: "pc-windows",
			rule: "local",
			shown: false,
		});
	});

	it("falls back to local when the dashboard's node never answers", async () => {
		const { windows } = await linkedPair();
		windows.trackers.dashboards.announcedBy("pc-wsl", true, 0);
		vi.spyOn(windows.clients, "peerFor").mockReturnValue({ send: () => {} });
		vi.useFakeTimers();
		try {
			const session = notifyPin(windows);
			vi.advanceTimersByTime(5_000);
			expect(session.reply("notify-pin-result")).toMatchObject({
				node: "pc-windows",
				rule: "local",
				shown: false,
			});
		} finally {
			vi.useRealTimers();
		}
	});

	it("notifies locally when the dashboard's node is not connected", async () => {
		const { windows } = await linkedPair();
		windows.trackers.dashboards.announcedBy("laptop", true, 0);

		expect(await result(notifyPin(windows))).toMatchObject({
			node: "pc-windows",
			rule: "local",
			shown: false,
		});
	});
});
