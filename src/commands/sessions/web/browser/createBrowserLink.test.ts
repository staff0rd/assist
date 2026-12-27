import { EventEmitter } from "node:events";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { BrowserIdentity } from "../../../extension/browserLink/types";
import { createBrowserLink } from "./createBrowserLink";
import type { LinkSocket } from "./LinkSocket";

const agentProfile = { agentProfile: "assist-agent" };
const agent = { id: "ab12cd", name: "Firefox 146.0", ...agentProfile };
const NOT_CONNECTED =
	"the agent profile assist-agent is not connected to this web server. Open it with `assist browser open`";
const dev = { id: "9f8e7d", name: "Firefox 147.0b5" };

class FakeSocket extends EventEmitter {
	sent: Record<string, unknown>[] = [];
	send(data: string): void {
		this.sent.push(JSON.parse(data));
	}
	receive(message: Record<string, unknown>): void {
		this.emit("message", Buffer.from(JSON.stringify(message)));
	}
}

function connect(
	link: ReturnType<typeof createBrowserLink>,
	browser: BrowserIdentity = agent,
	activeAgoMs?: number,
): FakeSocket {
	const ws = new FakeSocket();
	link.attach(ws as unknown as LinkSocket);
	ws.receive({ type: "hello", version: "1.2.3", browser, activeAgoMs });
	return ws;
}

function answer(ws: FakeSocket, reply: Record<string, unknown>): void {
	const { id } = ws.sent.at(-1) as { id: string };
	ws.receive({ type: "response", id, ...reply });
}

describe("createBrowserLink", () => {
	beforeEach(() => vi.useFakeTimers());
	afterEach(() => vi.useRealTimers());

	it("relays a request and returns the reply with the extension version", async () => {
		const link = createBrowserLink();
		const ws = connect(link);
		const reply = link.request({ op: "status" }, 1000, agentProfile);
		await vi.advanceTimersByTimeAsync(0);
		const { id } = ws.sent[0] as { id: string };
		expect(ws.sent[0]).toMatchObject({ type: "request", op: "status" });
		const result = { tabUrl: "https://github.com/", contentScript: true };
		ws.receive({ type: "response", id, ok: true, result });
		await expect(reply).resolves.toEqual({
			ok: true,
			result,
			version: "1.2.3",
			browser: agent,
			browsers: [agent],
		});
	});

	it("limits a request to its session's window unless it names a browser", async () => {
		const link = createBrowserLink();
		const ws = connect(link);
		const ask = async (choice: Parameters<typeof link.request>[2]) => {
			void link.request({ op: "read" }, 1000, choice);
			await vi.advanceTimersByTimeAsync(0);
			const { owner } = ws.sent.at(-1) as { owner?: object };
			answer(ws, { ok: true, result: { tabUrl: "", tree: "" } });
			return owner;
		};
		expect(await ask({ ...agentProfile, session: "88-12" })).toEqual({
			session: "88-12",
		});
		expect(await ask(agentProfile)).toEqual({});
		expect(await ask(agent.id)).toBeUndefined();
	});

	it("fails fast when no extension has connected recently", async () => {
		const link = createBrowserLink({ recentLinkMs: 0 });
		vi.advanceTimersByTime(1);
		await expect(
			link.request({ op: "status" }, 1000, agentProfile),
		).rejects.toMatchObject({
			status: 503,
			message: expect.stringContaining(
				"the agent profile assist-agent is not connected",
			),
		});
	});

	it("answers status without waiting, even just after a disconnect", async () => {
		const link = createBrowserLink();
		connect(link).emit("close");
		vi.advanceTimersByTime(12_000);
		await expect(
			link.request({ op: "status" }, 1000, agentProfile),
		).rejects.toMatchObject({
			status: 503,
			message:
				"the agent profile assist-agent is not connected to this web server; it disconnected 12s ago. Open it with `assist browser open`",
		});
	});

	it("sends a command once a dropped extension reconnects within a second", async () => {
		const link = createBrowserLink();
		connect(link).emit("close");
		const reply = link.request({ op: "read" }, 1000, agentProfile);
		await vi.advanceTimersByTimeAsync(900);
		const ws = connect(link);
		await vi.advanceTimersByTimeAsync(0);
		answer(ws, { ok: true, result: { tabUrl: "", tree: "" } });
		await expect(reply).resolves.toMatchObject({ ok: true });
	});

	it("fails other commands after waiting a second for a reconnect", async () => {
		const link = createBrowserLink();
		connect(link).emit("close");
		const settled = vi.fn();
		link.request({ op: "read" }, 1000, agentProfile).catch(settled);
		await vi.advanceTimersByTimeAsync(999);
		expect(settled).not.toHaveBeenCalled();
		await vi.advanceTimersByTimeAsync(1);
		expect(settled).toHaveBeenCalledWith(
			expect.objectContaining({
				status: 503,
				message: expect.stringContaining("disconnected 1s ago"),
			}),
		);
	});

	it("does not mention a disconnect when no extension ever connected", async () => {
		const link = createBrowserLink();
		await expect(
			link.request({ op: "status" }, 1000, agentProfile),
		).rejects.toMatchObject({
			message: NOT_CONNECTED,
		});
	});

	it.each(["status", "read"] as const)(
		"does not claim Firefox is closed when looking for it fails on %s",
		async (op) => {
			const link = createBrowserLink({
				firefoxState: async () => {
					throw new Error("invalid config");
				},
			});
			const settled = vi.fn();
			link.request({ op }, 1000, agentProfile).catch(settled);
			await vi.advanceTimersByTimeAsync(1000);
			expect(settled).toHaveBeenCalledWith(
				expect.objectContaining({
					status: 503,
					message: NOT_CONNECTED,
				}),
			);
		},
	);

	it.each(["status", "read"] as const)(
		"says Firefox is not running and how to open the agent profile on %s",
		async (op) => {
			const link = createBrowserLink({
				recentLinkMs: 0,
				firefoxState: async () => ({ path: "/dev/firefox", running: false }),
			});
			vi.advanceTimersByTime(1);
			await expect(
				link.request({ op }, 1000, agentProfile),
			).rejects.toMatchObject({
				status: 503,
				message: expect.stringMatching(
					/\/dev\/firefox is not running.*`assist browser open`/,
				),
			});
		},
	);

	it("does not say whose Firefox is open when the agent profile is missing", async () => {
		const link = createBrowserLink({
			firefoxState: async () => ({ path: "/dev/firefox", running: true }),
		});
		connect(link).emit("close");
		vi.advanceTimersByTime(12_000);
		await expect(
			link.request({ op: "status" }, 1000, agentProfile),
		).rejects.toMatchObject({
			status: 503,
			message:
				"the agent profile assist-agent is not connected to this web server; it disconnected 12s ago. Open it with `assist browser open`",
		});
	});

	it("times out when the extension does not reply", async () => {
		const link = createBrowserLink();
		connect(link);
		const reply = link.request({ op: "status" }, 1000, agentProfile);
		const assertion = expect(reply).rejects.toMatchObject({
			status: 504,
			message: expect.stringContaining("did not reply within 1s"),
		});
		await vi.advanceTimersByTimeAsync(1000);
		await assertion;
	});

	it("rejects pending requests when the extension disconnects", async () => {
		const link = createBrowserLink({ recentLinkMs: 0 });
		const ws = connect(link);
		const reply = link.request({ op: "status" }, 1000, agentProfile);
		await vi.advanceTimersByTimeAsync(0);
		ws.emit("close");
		await expect(reply).rejects.toMatchObject({ status: 502 });
		vi.advanceTimersByTime(1);
		await expect(
			link.request({ op: "status" }, 1000, agentProfile),
		).rejects.toMatchObject({
			status: 503,
		});
	});

	it.each([
		{ op: "tabs", action: "list" },
		{ op: "read" },
		{ op: "read", url: "github" },
	] as const)(
		"relays %j to the agent profile, not the browser used last",
		async (request) => {
			const link = createBrowserLink();
			const ws = connect(link);
			await vi.advanceTimersByTimeAsync(1000);
			const user = connect(link, dev, 0);
			user.receive({ type: "active" });
			const reply = link.request(request, 1000, agentProfile);
			await vi.advanceTimersByTimeAsync(0);
			answer(ws, { ok: true, result: { tabUrl: "" } });
			await expect(reply).resolves.toMatchObject({
				browser: agent,
				browsers: [dev, agent],
			});
			expect(user.sent).toEqual([]);
		},
	);

	it("never tries another browser when the agent profile has no tab matching --url", async () => {
		const link = createBrowserLink();
		const user = connect(link, dev);
		const ws = connect(link);
		const error = 'no open tab has a URL containing "b4ff81ee"';
		const reply = link.request(
			{ op: "read", url: "b4ff81ee" },
			1000,
			agentProfile,
		);
		await vi.advanceTimersByTimeAsync(0);
		answer(ws, { ok: false, error });
		await expect(reply).resolves.toMatchObject({ ok: false, error });
		expect(user.sent).toEqual([]);
	});

	it.each([
		{ op: "read" },
		{ op: "read", url: "github" },
		{ op: "tabs", action: "open", to: "https://example.com/" },
	] as const)(
		"fails %j and leaves other browsers alone when the agent profile isn't connected",
		async (request) => {
			const link = createBrowserLink();
			const user = connect(link, dev);
			const other = connect(link, { ...agent, agentProfile: "someone-else" });
			const failure = expect(
				link.request(request, 1000, agentProfile),
			).rejects.toMatchObject({ status: 503, message: NOT_CONNECTED });
			await vi.advanceTimersByTimeAsync(1000);
			await failure;
			expect([...user.sent, ...other.sent]).toEqual([]);
		},
	);

	it("names the other browsers on status when the agent profile isn't connected", async () => {
		const link = createBrowserLink();
		const user = connect(link, dev);
		await expect(
			link.request({ op: "status" }, 1000, agentProfile),
		).rejects.toMatchObject({
			status: 503,
			message: `${NOT_CONNECTED}. Other browsers, reached only with --browser <id>: Firefox 147.0b5 (id 9f8e7d)`,
		});
		expect(user.sent).toEqual([]);
	});

	it("waits for a dropped agent profile while another browser connects", async () => {
		const link = createBrowserLink();
		connect(link).emit("close");
		const reply = link.request({ op: "read" }, 1000, agentProfile);
		await vi.advanceTimersByTimeAsync(300);
		const user = connect(link, dev);
		await vi.advanceTimersByTimeAsync(300);
		const ws = connect(link);
		await vi.advanceTimersByTimeAsync(0);
		answer(ws, { ok: true, result: { tabUrl: "", tree: "" } });
		await expect(reply).resolves.toMatchObject({ ok: true });
		expect(user.sent).toEqual([]);
	});

	it("does not send a chosen browser's user to open the agent profile", async () => {
		const link = createBrowserLink();
		await expect(
			link.request({ op: "status" }, 1000, "9f8e7d"),
		).rejects.toMatchObject({
			status: 503,
			message: "no assist extension is connected to this web server",
		});
	});

	it("keeps a browser's activity when it reconnects without reporting any", async () => {
		const link = createBrowserLink();
		const used = connect(link);
		await vi.advanceTimersByTimeAsync(1000);
		used.receive({ type: "active" });
		await vi.advanceTimersByTimeAsync(1000);
		connect(link, dev);
		used.emit("close");
		connect(link);
		expect(link.browsers()).toEqual([agent, dev]);
	});

	it("ranks a reconnecting browser by the activity it reports", async () => {
		const link = createBrowserLink();
		connect(link, dev, 0);
		await vi.advanceTimersByTimeAsync(1000);
		connect(link, agent, 60_000);
		expect(link.browsers()).toEqual([dev, agent]);
	});

	it("relays to the browser the user chose", async () => {
		const link = createBrowserLink();
		connect(link);
		const chosen = connect(link, dev);
		link.request({ op: "status" }, 1000, "147").catch(() => undefined);
		await vi.advanceTimersByTimeAsync(0);
		expect(chosen.sent).toHaveLength(1);
	});

	it("refuses a choice that matches no connected browser", async () => {
		const link = createBrowserLink();
		connect(link);
		await expect(
			link.request({ op: "status" }, 1000, "chrome"),
		).rejects.toMatchObject({
			status: 404,
			message: expect.stringContaining("Firefox 146.0 (id ab12cd, "),
		});
	});

	it("marks the browser that claims with a code as the agent's, and tells it so", () => {
		const link = createBrowserLink();
		connect(link, { id: "user", name: "Firefox 146.0" });
		const ws = connect(link, dev);
		const claim = link.issueAgentClaim("assist-agent");
		ws.receive({ type: "hello", version: "1.2.3", browser: dev, claim });
		expect(ws.sent).toEqual([{ type: "agent", profile: "assist-agent" }]);
		expect(link.browsers()).toContainEqual({
			...dev,
			agentProfile: "assist-agent",
		});
		expect(link.browsers()).toContainEqual({
			id: "user",
			name: "Firefox 146.0",
		});
	});

	it("refuses a claim that was already used, has expired or was never issued", () => {
		const link = createBrowserLink();
		const claimWith = (claim: string, browser: typeof dev) => {
			const ws = connect(link, browser);
			ws.receive({ type: "hello", version: "1.2.3", browser, claim });
			return ws.sent.length;
		};
		const used = link.issueAgentClaim("assist-agent");
		expect(claimWith(used, dev)).toBe(1);
		expect(claimWith(used, { ...dev, id: "user" })).toBe(0);
		expect(claimWith("guess", { ...dev, id: "user" })).toBe(0);
		const old = link.issueAgentClaim("assist-agent");
		vi.advanceTimersByTime(5 * 60_000);
		expect(claimWith(old, { ...dev, id: "user" })).toBe(0);
	});

	it("knows the agent's browser again after the web server restarts", () => {
		const link = createBrowserLink();
		connect(link, agent);
		expect(link.browsers()).toEqual([agent]);
	});

	it("logs and passes on that a request waits for permission", async () => {
		const log = vi.spyOn(console, "log").mockImplementation(() => undefined);
		const link = createBrowserLink();
		const ws = connect(link);
		const onGrant = vi.fn();
		const reply = link.request({ op: "read" }, 1000, agentProfile, onGrant);
		await vi.advanceTimersByTimeAsync(0);
		const { id } = ws.sent[0] as { id: string };
		const waiting = { state: "waiting", wants: "act on amazon.com" };
		ws.receive({ type: "grant", id, ...waiting });
		ws.receive({ type: "grant", id, ...waiting, state: "opened", ms: 210 });
		answer(ws, { ok: false, error: "denied" });
		await reply;
		ws.receive({ type: "grant", id, ...waiting });
		expect(onGrant).toHaveBeenCalledTimes(2);
		expect(log).toHaveBeenLastCalledWith(
			"browser link: the prompt to let assist act on amazon.com opened after 210ms",
		);
		log.mockRestore();
	});
});
