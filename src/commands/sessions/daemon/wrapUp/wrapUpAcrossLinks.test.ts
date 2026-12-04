import { afterEach, describe, expect, it, vi } from "vitest";
import { makeSession } from "../../../../test/mothers/makeSession";
import type { SessionClient } from "../broadcast";
import { dispatchMessage } from "../dispatchMessage";
import type { InProcessPeer } from "../links/inProcessClient";
import { inProcessTransport } from "../links/inProcessTransport";
import type { LinkSpec } from "../links/LinkStatus";
import { SessionManager } from "../SessionManager";
import type { Session, SessionStatus } from "../types";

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
vi.mock("../daemonLog", () => ({
	daemonLog: vi.fn(),
	relayDaemonLog: vi.fn(),
	recentDaemonLogLines: () => [],
}));

type Card = { id: string; wrapUp?: string; leftovers?: string[] };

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

function addAgent(manager: SessionManager, id: string, status: SessionStatus) {
	const send = vi.fn();
	manager.update((sessions) => {
		sessions.set(
			id,
			makeSession({
				id,
				status,
				pty: { sdk: { send } } as unknown as Session["pty"],
			}),
		);
		return true;
	});
	return send;
}

function viewer() {
	const received: Record<string, unknown>[] = [];
	const client: SessionClient = { send: (d) => received.push(JSON.parse(d)) };
	const card = (id: string) =>
		(
			(received.filter((m) => m.type === "sessions").at(-1)?.sessions ??
				[]) as Card[]
		).find((s) => s.id === id);
	return { client, card };
}

async function linkedPair() {
	const wsl = node("pc-wsl", [
		{ name: "pc-windows", url: "http://pc-windows" },
	]);
	const windows = node("pc-windows");
	const view = viewer();
	wsl.addClient(view.client);
	return { wsl, windows, view };
}

afterEach(() => {
	for (const peer of peers.values()) peer.manager.links.dispose();
	peers.clear();
});

describe("wrap-up across linked nodes", () => {
	it("wraps up a group spanning both nodes and relays each stage back", async () => {
		const { wsl, windows, view } = await linkedPair();
		const local = addAgent(wsl, "1", "waiting");
		const idle = addAgent(windows, "3", "waiting");
		addAgent(windows, "4", "running");
		wsl.links.reload();
		await vi.waitFor(() => expect(view.card("pc-windows:4")).toBeDefined());

		dispatchMessage(view.client, wsl, {
			type: "wrap-up",
			sessionIds: ["1", "pc-windows:3", "pc-windows:4"],
			note: "main only",
		});

		expect(local).toHaveBeenCalledWith("/wrap-up main only");
		expect(idle).toHaveBeenCalledWith("/wrap-up main only");
		await vi.waitFor(() => {
			expect(view.card("pc-windows:3")?.wrapUp).toBe("sent");
			expect(view.card("pc-windows:4")?.wrapUp).toBe("queued");
		});
	});

	it("relays a linked session's leftovers verdict to the viewer's card", async () => {
		const { wsl, windows, view } = await linkedPair();
		addAgent(windows, "3", "waiting");
		wsl.links.reload();
		await vi.waitFor(() => expect(view.card("pc-windows:3")).toBeDefined());
		dispatchMessage(view.client, wsl, {
			type: "wrap-up",
			sessionIds: ["pc-windows:3"],
			note: "",
		});
		await vi.waitFor(() =>
			expect(view.card("pc-windows:3")?.wrapUp).toBe("sent"),
		);

		dispatchMessage({ send: vi.fn() }, windows, {
			type: "set-leftovers",
			sessionId: "3",
			leftovers: ["stale draft of #1386"],
		});

		await vi.waitFor(() =>
			expect(view.card("pc-windows:3")?.leftovers).toEqual([
				"stale draft of #1386",
			]),
		);
		expect(view.card("pc-windows:3")?.wrapUp).toBeUndefined();
	});
});
