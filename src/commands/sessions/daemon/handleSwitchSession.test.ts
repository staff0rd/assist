import { describe, expect, it, vi } from "vitest";
import { makeSessionInfo } from "../../../test/mothers/makeSessionInfo";
import { ClientHub } from "./ClientHub";
import { dispatchMessage } from "./dispatchMessage";
import type { PrPreviewCoordinator } from "./PrPreviewCoordinator";
import { ConnectionTrackers } from "./ConnectionTrackers";
import { releaseClient } from "./releaseClient";
import type { SessionManager } from "./SessionManager";

vi.mock("./daemonLog", () => ({
	daemonLog: vi.fn(),
	recentDaemonLogLines: () => [],
}));

type Msg = Record<string, unknown>;

function client() {
	const received: Msg[] = [];
	return {
		received,
		send: (data: string) => void received.push(JSON.parse(data)),
		shown: () =>
			received.filter((m) => m.type === "show-session").map((m) => m.sessionId),
	};
}

function setup() {
	const clients = new ClientHub();
	const trackers = new ConnectionTrackers(new Map(), vi.fn());
	const manager = {
		clients,
		trackers,
		links: { relayUserActivity: vi.fn(), localNode: () => "pc-wsl" },
		listSessions: () => [
			makeSessionInfo({ id: "7", title: "Fix the parser" }),
			makeSessionInfo({ id: "pc-windows:3", title: "Windows build" }),
		],
	} as unknown as SessionManager;
	const cli = client();
	const dispatch = (from: ReturnType<typeof client>, msg: Msg) =>
		dispatchMessage(from, manager, msg);
	return {
		clients,
		dispatch,
		cli,
		switchTo: (sessionId: string) => {
			dispatch(cli, { type: "switch-session", sessionId });
			return cli.received.at(-1);
		},
		disconnect: (gone: ReturnType<typeof client>) =>
			releaseClient(
				gone,
				clients,
				{ clearWaiter: vi.fn() } as unknown as PrPreviewCoordinator,
				trackers,
			),
	};
}

describe("switch-session", () => {
	it("shows the session only in the dashboard used last and replies with its title", () => {
		const { dispatch, switchTo } = setup();
		const [a, b] = [client(), client()];
		dispatch(a, { type: "user-activity" });
		dispatch(b, { type: "user-activity" });
		dispatch(a, { type: "user-activity" });

		expect(switchTo("7")).toEqual({
			type: "switch-result",
			title: "Fix the parser",
		});
		expect(a.shown()).toEqual(["7"]);
		expect(b.shown()).toEqual([]);
	});

	it("shows a linked session by its namespaced id", () => {
		const { dispatch, switchTo } = setup();
		const a = client();
		dispatch(a, { type: "user-activity" });

		expect(switchTo("pc-windows:3")).toMatchObject({ title: "Windows build" });
		expect(a.shown()).toEqual(["pc-windows:3"]);
	});

	it("tells a dashboard it is superseded once another is used", () => {
		const { dispatch } = setup();
		const [a, b] = [client(), client()];
		dispatch(a, { type: "user-activity" });
		dispatch(b, { type: "user-activity" });
		dispatch(b, { type: "user-activity" });

		expect(a.received).toEqual([{ type: "dashboard-superseded" }]);
		expect(b.received).toEqual([]);
	});

	it("ignores the pointer crossing another dashboard", () => {
		const { dispatch, switchTo, clients } = setup();
		const [a, b] = [client(), client()];
		dispatch(a, { type: "user-activity" });
		dispatch(b, { type: "user-activity", hover: true });
		switchTo("7");

		expect(a.shown()).toEqual(["7"]);
		expect(b.shown()).toEqual([]);
		expect(clients.userActivity.get()).toEqual(expect.any(Number));
	});

	it("falls back to the next most recent dashboard when the last one closes", () => {
		const { dispatch, switchTo, disconnect } = setup();
		const [a, b] = [client(), client()];
		dispatch(a, { type: "user-activity" });
		dispatch(b, { type: "user-activity" });
		disconnect(b);
		switchTo("7");

		expect(a.shown()).toEqual(["7"]);
		expect(b.shown()).toEqual([]);
	});

	it("keeps the order dashboards were used in when they reconnect to a new daemon", () => {
		const { dispatch, switchTo, clients } = setup();
		const [recent, older, unused] = [client(), client(), client()];
		dispatch(recent, { type: "dashboard-opened", usedMsAgo: 1_000 });
		dispatch(older, { type: "dashboard-opened", usedMsAgo: 60_000 });
		dispatch(unused, { type: "dashboard-opened" });
		switchTo("7");

		expect(recent.shown()).toEqual(["7"]);
		expect(older.shown()).toEqual([]);
		expect(unused.shown()).toEqual([]);
		expect(clients.userActivity.get()).toBeUndefined();
	});

	it("refuses an unknown session without moving the dashboard", () => {
		const { dispatch, switchTo } = setup();
		const a = client();
		dispatch(a, { type: "user-activity" });

		expect(switchTo("99")).toEqual({
			type: "switch-result",
			error: "No session 99 (see assist sessions list)",
		});
		expect(a.shown()).toEqual([]);
	});

	it("refuses when no dashboard is open", () => {
		const { dispatch, switchTo, disconnect } = setup();
		const a = client();
		dispatch(a, { type: "user-activity" });
		disconnect(a);

		expect(switchTo("7")).toEqual({
			type: "switch-result",
			error: "No dashboard is open",
		});
	});
});
