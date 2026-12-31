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
import type { Session } from "../types";

const helloName = vi.hoisted(() => ({ current: "pc-wsl" }));
const showNotification = vi.hoisted(() => vi.fn(() => true));
const approveUnlockPin = vi.hoisted(() =>
	vi.fn(async (): Promise<string | undefined> => "Approved docs changes."),
);

vi.mock("../../shared/resolveNodeName", () => ({
	resolveNodeName: () => helloName.current,
}));
vi.mock("../../../notify/showNotification", () => ({ showNotification }));
vi.mock("../../../notify/approveUnlockPin", () => ({
	APP_PIN_AREAS: new Set(["docs", "schema"]),
	approveUnlockPin,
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

const PIN = "042";

function cli() {
	const raw: string[] = [];
	const client: SessionClient = { send: (d) => raw.push(d) };
	const received = () => raw.map((line) => JSON.parse(line) as Msg);
	const reply = (type: string) => received().find((m) => m.type === type);
	return { client, raw, reply };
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

function seedSession(manager: SessionManager, overrides: Partial<Session>) {
	manager.update((sessions) => {
		sessions.set(
			"3",
			makeSession({
				id: "3",
				name: "s3",
				status: "running",
				pty: makePty().pty,
				...overrides,
			}),
		);
		return true;
	});
}

function viewer(manager: SessionManager) {
	const phone = cli();
	manager.addClient(phone.client);
	manager.io.trackViewer(phone.client, { viewerId: "phone" });
	return phone;
}

function notifyPin(manager: SessionManager) {
	const agent = cli();
	dispatchMessage(agent.client, manager, {
		type: "notify-pin",
		sessionId: "3",
		requestId: "n1",
		area: "docs",
		pin: PIN,
		label: "a1 Story (phase 2)",
		phase: 2,
		title: "assist docs unlock: a1 Story (phase 2)",
		message: `Pin ${PIN} — run: assist docs confirm ${PIN}`,
	});
	return agent;
}

function expectPinOnlyIn(sent: string[], others: string[][]) {
	expect(sent.filter((line) => line.includes(PIN))).toHaveLength(1);
	for (const lines of others)
		expect(lines.some((line) => line.includes(PIN))).toBe(false);
	const logged = vi.mocked(daemonLog).mock.calls.map((c) => String(c[0]));
	expect(logged.some((line) => line.includes(PIN))).toBe(false);
}

beforeEach(() => {
	helloName.current = "pc-wsl";
	showNotification.mockReturnValue(true);
	approveUnlockPin.mockResolvedValue("Approved docs changes.");
});

afterEach(() => {
	for (const peer of peers.values()) peer.manager.links.dispose();
	peers.clear();
	vi.clearAllMocks();
});

describe("PIN card on the iOS app viewing a local session", () => {
	function setup(app = true) {
		const manager = node("pc-wsl");
		seedSession(manager, {
			activeViewer: "phone",
			activeViewerNode: "pc-wsl",
			activeViewerApp: app || undefined,
		});
		const phone = viewer(manager);
		const desktop = cli();
		manager.addClient(desktop.client);
		return { manager, phone, desktop };
	}

	it("sends the PIN to the app viewer only and reports it delivered", () => {
		const { manager, phone, desktop } = setup();

		const agent = notifyPin(manager);

		expect(agent.reply("notify-pin-result")).toEqual({
			type: "notify-pin-result",
			requestId: "n1",
			node: "pc-wsl",
			rule: "active-viewer",
			shown: true,
			app: true,
		});
		expect(phone.reply("unlock-pin")).toMatchObject({
			sessionId: "3",
			area: "docs",
			pin: PIN,
			phase: 2,
			label: "a1 Story (phase 2)",
		});
		expect(showNotification).not.toHaveBeenCalled();
		expectPinOnlyIn(phone.raw, [
			desktop.raw,
			agent.raw,
			[JSON.stringify(manager.listSessions())],
		]);
	});

	it("approves through the daemon and types the outcome into the session", async () => {
		const { manager, phone } = setup();
		notifyPin(manager);
		const typePrompt = vi.spyOn(manager.io, "typePrompt");
		const { cardId } = phone.reply("unlock-pin") as Msg;

		dispatchMessage(phone.client, manager, {
			type: "unlock-pin-approve",
			cardId,
			pin: PIN,
		});

		await vi.waitFor(() =>
			expect(phone.reply("unlock-pin-result")).toEqual({
				type: "unlock-pin-result",
				cardId,
				approved: true,
			}),
		);
		expect(approveUnlockPin).toHaveBeenCalledWith("docs", PIN);
		expect(typePrompt).toHaveBeenCalledWith("3", "Approved docs changes.");
	});

	it("falls back to the desktop notification when the card is dismissed", () => {
		const { manager, phone } = setup();
		notifyPin(manager);
		const { cardId } = phone.reply("unlock-pin") as Msg;

		dispatchMessage(phone.client, manager, {
			type: "unlock-pin-dismiss",
			cardId,
		});

		expect(showNotification).toHaveBeenCalledWith({
			title: "assist docs unlock: a1 Story (phase 2)",
			message: expect.stringContaining(PIN),
		});
		expect(approveUnlockPin).not.toHaveBeenCalled();
	});

	it("falls back to the desktop notification when the app connection closes", () => {
		const { manager, phone } = setup();
		const closers: (() => void)[] = [];
		phone.client.onClose = (listener) => closers.push(listener);
		notifyPin(manager);
		const { cardId } = phone.reply("unlock-pin") as Msg;

		for (const close of closers) close();

		expect(showNotification).toHaveBeenCalledWith({
			title: "assist docs unlock: a1 Story (phase 2)",
			message: expect.stringContaining(PIN),
		});
		expectPinOnlyIn(phone.raw, []);
		dispatchMessage(phone.client, manager, {
			type: "unlock-pin-dismiss",
			cardId,
		});
		expect(showNotification).toHaveBeenCalledTimes(1);
	});

	it("clears the card when the PIN is confirmed outside the app", () => {
		const { manager, phone, desktop } = setup();
		notifyPin(manager);
		const { cardId } = phone.reply("unlock-pin") as Msg;
		const confirmer = cli();

		dispatchMessage(confirmer.client, manager, {
			type: "unlock-pin-confirmed",
			area: "docs",
			pin: PIN,
		});

		expect(confirmer.reply("unlock-pin-confirmed-ack")).toBeDefined();
		expect(phone.reply("unlock-pin-cleared")).toEqual({
			type: "unlock-pin-cleared",
			cardId,
		});
		expectPinOnlyIn(phone.raw, [desktop.raw]);
		dispatchMessage(phone.client, manager, {
			type: "unlock-pin-dismiss",
			cardId,
		});
		expect(showNotification).not.toHaveBeenCalled();
	});

	it("keeps the card when a different PIN is confirmed", () => {
		const { manager, phone } = setup();
		notifyPin(manager);

		dispatchMessage(cli().client, manager, {
			type: "unlock-pin-confirmed",
			area: "docs",
			pin: "999",
		});

		expect(phone.reply("unlock-pin-cleared")).toBeUndefined();
	});

	it("notifies locally when the active viewer is not the app", () => {
		const { manager, phone } = setup(false);

		const agent = notifyPin(manager);

		expect(agent.reply("notify-pin-result")).toEqual({
			type: "notify-pin-result",
			requestId: "n1",
			node: "pc-wsl",
			rule: "active-viewer",
			shown: false,
		});
		expect(phone.reply("unlock-pin")).toBeUndefined();
	});
});

describe("PIN card relayed to the app on a linked viewer node", () => {
	async function linkedPair() {
		const wsl = node("pc-wsl", [
			{ name: "pc-windows", url: "http://pc-windows" },
		]);
		const windows = node("pc-windows");
		seedSession(windows, {
			activeViewer: "phone",
			activeViewerNode: "pc-wsl",
			activeViewerApp: true,
		});
		helloName.current = "pc-wsl";
		wsl.links.reload();
		await vi.waitFor(() =>
			expect(wsl.links.nodes().links[0].state).toBe("connected"),
		);
		return { wsl, windows, phone: viewer(wsl) };
	}

	it("shows the PIN in the app and approves on the session's node", async () => {
		const { wsl, windows, phone } = await linkedPair();

		const agent = notifyPin(windows);
		await vi.waitFor(() =>
			expect(agent.reply("notify-pin-result")).toEqual({
				type: "notify-pin-result",
				requestId: "n1",
				node: "pc-wsl",
				rule: "active-viewer",
				shown: true,
				app: true,
			}),
		);
		const card = phone.reply("unlock-pin") as Msg;
		expect(card).toMatchObject({ sessionId: "pc-windows:3", pin: PIN });
		expect(showNotification).not.toHaveBeenCalled();
		expectPinOnlyIn(phone.raw, [
			[JSON.stringify(wsl.listSessions())],
			[JSON.stringify(windows.listSessions())],
		]);

		dispatchMessage(phone.client, wsl, {
			type: "unlock-pin-approve",
			cardId: card.cardId,
			pin: PIN,
		});

		await vi.waitFor(() =>
			expect(phone.reply("unlock-pin-result")).toMatchObject({
				approved: true,
			}),
		);
		expect(approveUnlockPin).toHaveBeenCalledWith("docs", PIN);
	});

	it("clears the app card when the PIN is confirmed on the session's node", async () => {
		const { wsl, windows, phone } = await linkedPair();
		const agent = notifyPin(windows);
		await vi.waitFor(() =>
			expect(agent.reply("notify-pin-result")).toMatchObject({ app: true }),
		);
		const { cardId } = phone.reply("unlock-pin") as Msg;

		dispatchMessage(cli().client, windows, {
			type: "unlock-pin-confirmed",
			area: "docs",
			pin: PIN,
		});

		await vi.waitFor(() =>
			expect(phone.reply("unlock-pin-cleared")).toEqual({
				type: "unlock-pin-cleared",
				cardId,
			}),
		);
		expectPinOnlyIn(phone.raw, []);
		dispatchMessage(phone.client, wsl, {
			type: "unlock-pin-approve",
			cardId,
			pin: PIN,
		});
		await vi.waitFor(() =>
			expect(phone.reply("unlock-pin-result")).toMatchObject({
				approved: false,
			}),
		);
		expect(approveUnlockPin).not.toHaveBeenCalled();
	});

	it("refuses a relayed approval the session's node never issued", async () => {
		const { windows } = await linkedPair();
		const stranger = cli();

		dispatchMessage(stranger.client, windows, {
			type: "relayed-pin-approve",
			requestId: "n1",
			pin: PIN,
		});

		await vi.waitFor(() =>
			expect(stranger.reply("relayed-pin-approved")).toMatchObject({
				approved: false,
			}),
		);
		expect(approveUnlockPin).not.toHaveBeenCalled();
	});
});
