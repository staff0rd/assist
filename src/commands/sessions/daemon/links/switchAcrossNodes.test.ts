import { afterEach, describe, expect, it, vi } from "vitest";
import { makePty } from "../../../../test/mothers/makePty";
import { makeSession } from "../../../../test/mothers/makeSession";
import type { SessionClient } from "../broadcast";
import { dispatchMessage } from "../dispatchMessage";
import { messageHandlers } from "../messageHandlers";
import { SessionManager } from "../SessionManager";
import type { InProcessPeer } from "./inProcessClient";
import { inProcessTransport } from "./inProcessTransport";

const helloName = vi.hoisted(() => ({ current: "" }));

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
	discoverSessions: async () => [],
}));
vi.mock("../daemonLog", () => ({
	daemonLog: vi.fn(),
	relayDaemonLog: vi.fn(),
	recentDaemonLogLines: () => [],
}));

type Msg = Record<string, unknown>;

const peers = new Map<string, InProcessPeer>();
const bridge = inProcessTransport(peers, (name) => {
	helloName.current = name;
});

function node(name: string, linkedTo: string[], sessionId: string) {
	const manager = new SessionManager();
	manager.links.configure({
		specs: () => linkedTo.map((n) => ({ name: n, url: `http://${n}` })),
		localNode: () => name,
		transport: bridge.transport,
		reconnectMs: 5,
	});
	peers.set(`http://${name}`, { name, manager });
	manager.update((sessions) => {
		sessions.set(
			sessionId,
			makeSession({
				id: sessionId,
				name: `${name} session`,
				status: "running",
				pty: makePty().pty,
			}),
		);
		return true;
	});
	return manager;
}

async function connect(manager: SessionManager, name: string) {
	helloName.current = name;
	manager.links.reload();
	await vi.waitFor(() => {
		for (const link of manager.links.nodes().links)
			expect(link.state).toBe("connected");
		expect(manager.links.sessions()).not.toEqual([]);
	});
}

function connection(manager: SessionManager) {
	const received: Msg[] = [];
	const client: SessionClient = {
		send: (data) => void received.push(JSON.parse(data)),
	};
	manager.addClient(client);
	return {
		send: (msg: Msg) => dispatchMessage(client, manager, msg),
		close: () => manager.removeClient(client),
		of: (type: string) => received.filter((m) => m.type === type),
		shown: () =>
			received.filter((m) => m.type === "show-session").map((m) => m.sessionId),
	};
}

function dashboard(manager: SessionManager) {
	const conn = connection(manager);
	conn.send({ type: "dashboard-opened" });
	return { ...conn, use: () => conn.send({ type: "user-activity" }) };
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 10));

async function switchTo(manager: SessionManager, sessionId: string) {
	const cli = connection(manager);
	cli.send({ type: "switch-session", sessionId });
	await vi.waitFor(() => expect(cli.of("switch-result")).toHaveLength(1), {
		timeout: 4_000,
	});
	cli.close();
	return cli.of("switch-result")[0];
}

async function linkedBothWays() {
	const mac = node("mac", ["pc-wsl"], "1");
	const wsl = node("pc-wsl", ["mac"], "2");
	await connect(mac, "mac");
	await connect(wsl, "pc-wsl");
	return {
		mac,
		wsl,
		macDashboard: dashboard(mac),
		wslDashboard: dashboard(wsl),
	};
}

afterEach(() => {
	for (const { manager } of peers.values()) manager.links.dispose();
	peers.clear();
});

describe("switching across linked nodes", () => {
	it.each([
		["2", "pc-wsl:2", "pc-wsl session"],
		["pc-wsl:2", "pc-wsl:2", "pc-wsl session"],
		["mac:1", "1", "mac session"],
	])(
		"moves the linked node's dashboard when it was used last (%s)",
		async (target, shown, title) => {
			const { wsl, macDashboard, wslDashboard } = await linkedBothWays();
			wslDashboard.use();
			await settle();
			macDashboard.use();
			await settle();

			expect(await switchTo(wsl, target)).toEqual({
				type: "switch-result",
				title,
			});
			expect(macDashboard.shown()).toEqual([shown]);
			expect(wslDashboard.shown()).toEqual([]);
		},
	);

	it("moves this node's dashboard to a linked session when it was used last", async () => {
		const { wsl, macDashboard, wslDashboard } = await linkedBothWays();
		macDashboard.use();
		await settle();
		wslDashboard.use();
		await settle();

		expect(await switchTo(wsl, "mac:1")).toMatchObject({
			title: "mac session",
		});
		expect(wslDashboard.shown()).toEqual(["mac:1"]);
		expect(macDashboard.shown()).toEqual([]);
	});

	it("tells a dashboard it is superseded by one on another node", async () => {
		const { macDashboard, wslDashboard } = await linkedBothWays();
		macDashboard.use();
		await settle();
		const before = macDashboard.of("dashboard-superseded").length;
		wslDashboard.use();
		await settle();

		expect(macDashboard.of("dashboard-superseded")).toHaveLength(before + 1);
	});

	it("returns to this node's dashboard once the linked one closes", async () => {
		const { wsl, macDashboard, wslDashboard } = await linkedBothWays();
		wslDashboard.use();
		await settle();
		macDashboard.use();
		await settle();
		macDashboard.close();
		await settle();

		await switchTo(wsl, "2");
		expect(wslDashboard.shown()).toEqual(["2"]);
	});

	it("reaches a dashboard used before the nodes were linked", async () => {
		const mac = node("mac", ["pc-wsl"], "1");
		const wsl = node("pc-wsl", [], "2");
		const macDashboard = dashboard(mac);
		macDashboard.use();
		await connect(mac, "mac");
		await settle();

		expect(await switchTo(wsl, "2")).toMatchObject({ title: "pc-wsl session" });
		expect(macDashboard.shown()).toEqual(["pc-wsl:2"]);
	});

	it("reaches the dashboard of a node that does not link back, for its own sessions only", async () => {
		const mac = node("mac", ["pc-wsl"], "1");
		const wsl = node("pc-wsl", [], "2");
		await connect(mac, "mac");
		const wslDashboard = dashboard(wsl);
		wslDashboard.use();
		await settle();

		expect(await switchTo(mac, "1")).toEqual({
			type: "switch-result",
			error: expect.stringContaining(
				"is on pc-wsl, which does not show session mac:1",
			),
		});
		expect(wslDashboard.shown()).toEqual([]);
		await switchTo(mac, "pc-wsl:2");
		expect(wslDashboard.shown()).toEqual(["2"]);
	});

	it("refuses, moving nothing, while the node whose dashboard was used last is disconnected", async () => {
		const { mac, wsl, macDashboard, wslDashboard } = await linkedBothWays();
		wslDashboard.use();
		await settle();
		macDashboard.use();
		await settle();
		peers.delete("http://mac");
		mac.links.dispose();
		bridge.dropAll("code 1006");

		expect(await switchTo(wsl, "2")).toEqual({
			type: "switch-result",
			error: expect.stringContaining(
				"The dashboard you used last is on mac, but mac link is",
			),
		});
		expect(await switchTo(wsl, "mac:1")).toEqual({
			type: "switch-result",
			error: expect.stringContaining("No session mac:1 here: mac link is"),
		});
		expect(wslDashboard.shown()).toEqual([]);
		expect(macDashboard.shown()).toEqual([]);

		wslDashboard.use();
		expect(await switchTo(wsl, "2")).toMatchObject({ title: "pc-wsl session" });
		expect(wslDashboard.shown()).toEqual(["2"]);
	});

	it("refuses when the dashboard used last is on a node too old to switch it", async () => {
		const wsl = node("pc-wsl", [], "2");
		const wslDashboard = dashboard(wsl);
		wslDashboard.use();
		const oldPeer = connection(wsl);
		helloName.current = "pc-wsl";
		oldPeer.send({ type: "hello", peer: true, nodeName: "mac" });
		oldPeer.send({ type: "user-activity" });

		expect(await switchTo(wsl, "2")).toEqual({
			type: "switch-result",
			error: expect.stringContaining(
				"is on mac, whose assist is too old to switch it",
			),
		});
		expect(wslDashboard.shown()).toEqual([]);
	});

	it("names the node when it does not answer", async () => {
		const { wsl, macDashboard } = await linkedBothWays();
		macDashboard.use();
		await settle();
		const ignored = vi
			.spyOn(messageHandlers, "switch-dashboard")
			.mockImplementation(() => {});

		const result = await switchTo(wsl, "2");
		ignored.mockRestore();

		expect(result).toEqual({
			type: "switch-result",
			error: "The dashboard you used last is on mac, which did not answer",
		});
	});
});
