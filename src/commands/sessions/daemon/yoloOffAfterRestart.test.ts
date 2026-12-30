import { beforeEach, describe, expect, it, vi } from "vitest";
import { makePty } from "../../../test/mothers/makePty";
import { makeSession } from "../../../test/mothers/makeSession";

const daemonLog = vi.hoisted(() => vi.fn());
const configYolo = vi.hoisted(() => ({ current: false }));
const spawn = vi.hoisted(() => vi.fn());
const fork = vi.hoisted(() => vi.fn(async () => ({ sessionId: "forked" })));

vi.mock("./daemonLog", () => ({ daemonLog, relayDaemonLog: vi.fn() }));
vi.mock("./yoloEnabled", () => ({ yoloEnabled: () => configYolo.current }));
vi.mock("./killPtyTree", () => ({ killPtyTree: vi.fn() }));
vi.mock("./rebindAfterRespawn", () => ({ rebindAfterRespawn: vi.fn() }));
vi.mock("./hasTranscriptOnDisk", () => ({ hasTranscriptOnDisk: () => true }));
vi.mock("./sdk/claude/spawnClaudeSdk", () => ({ spawnClaudeSdk: spawn }));
vi.mock("./haltSdkTurn", () => ({ haltSdkTurn: async () => {} }));
vi.mock("@anthropic-ai/claude-agent-sdk", () => ({ forkSession: fork }));
vi.mock("./loadPersistedSessions", () => ({
	loadPersistedSessions: () => [],
	persistLiveSessions: vi.fn(),
}));
vi.mock("./loadActiveSelection", () => ({
	loadActiveSelection: () => ({}),
	saveActiveSelection: vi.fn(),
}));

import { autopilotDecides } from "./autopilotDecides";
import { messageHandlers } from "./messageHandlers";
import { persistedSessionSchema } from "./persistedSessionSchema";
import { restartSession } from "./restartSession";
import { restoreBase } from "./restoreBase";
import { SessionManager } from "./SessionManager";
import { toPersistedSession } from "./toPersistedSession";
import { toSessionYolo } from "./toSessionYolo";
import type { Session } from "./types";

type Action = "restart" | "start-over" | "rewind";
type Source = { config?: boolean; session: Partial<Session> };

const sources: [string, Source][] = [
	["the toggle", { session: { yolo: true } }],
	["sessions.yolo config", { config: true, session: {} }],
	["autopilot's default", { session: { autopilot: "1" } }],
	["autopilot's default in a member", { session: { autopilot: "9" } }],
];
const actions: Action[] = ["restart", "start-over", "rewind"];

function setup({ config = false, session: overrides }: Source) {
	configYolo.current = config;
	const session = makeSession({
		id: "1",
		status: "waiting",
		harness: "claude-sdk",
		cwd: "/repo",
		claudeSessionId: "old",
		initialPrompt: "Task",
		pty: makePty().pty,
		...overrides,
	});
	const manager = new SessionManager();
	manager.update((sessions) => {
		sessions.set("1", session);
		return true;
	});
	const client = { send: vi.fn() };
	const send = async (type: Action, extra = {}) => {
		messageHandlers[type](client, manager, {
			type,
			sessionId: "1",
			requestId: "r",
			rewindTo: "m2",
			...extra,
		});
		const reply = type === "rewind" ? "rewound" : "restart-result";
		await vi.waitFor(() =>
			expect(client.send).toHaveBeenCalledWith(
				expect.stringContaining(`"type":"${reply}"`),
			),
		);
	};
	return { session, manager, client, send };
}

beforeEach(() => {
	vi.clearAllMocks();
	spawn.mockImplementation(() => makePty().pty);
});

describe.each(actions)("a user's %s", (action) => {
	it.each(sources)("switches off yolo set by %s", async (_name, source) => {
		const { session, send } = setup(source);
		expect(toSessionYolo(session)).toBe(true);

		await send(action);

		expect(session.yolo).toBe(false);
		expect(toSessionYolo(session)).toBe(false);
		expect(autopilotDecides(session)).toBe(false);
		expect(daemonLog).toHaveBeenCalledWith(
			"session 1 yolo off: restarted by the user",
		);
	});

	it("switches it off in a stopped session", async () => {
		const { session, send } = setup({
			session: { yolo: true, status: "done", pty: null },
		});
		await send(action);
		expect(spawn).toHaveBeenCalled();
		expect(session.yolo).toBe(false);
	});

	it("leaves an unset yolo unset when nothing had it on", async () => {
		const { session, send } = setup({ session: {} });
		await send(action);
		expect(session.yolo).toBeUndefined();
	});

	it("leaves yolo as it was when the session cannot be restarted", async () => {
		const { session, client, send } = setup({
			session: { yolo: true, commandType: "run" },
		});
		await send(action);
		expect(client.send).toHaveBeenCalledWith(
			expect.stringContaining('"ok":false'),
		);
		expect(session.yolo).toBe(true);
	});

	it.each([
		["running", {}],
		["stopped", { status: "done", pty: null } as const],
	])(
		"leaves yolo as it was when a %s session fails to start again",
		async (_name, state) => {
			const { session, send } = setup({
				session: { autopilot: "1", ...state },
			});
			spawn.mockImplementation(() => {
				throw new Error("no such directory");
			});
			await send(action);
			session.pendingRestart?.();
			expect(session.error).toBe("no such directory");
			expect(session.yolo).toBeUndefined();
			expect(toSessionYolo(session)).toBe(true);
		},
	);
});

it("stays off once the old process has gone and the new one starts", async () => {
	const { session, send } = setup({ session: { yolo: true } });
	await send("restart");
	expect(spawn).not.toHaveBeenCalled();
	session.pendingRestart?.();
	expect(spawn).toHaveBeenCalled();
	expect(session.yolo).toBe(false);
});

it("leaves the run's other sessions alone", async () => {
	const { manager, send } = setup({ session: { autopilot: "1" } });
	const member = makeSession({ id: "2", autopilot: "1" });
	manager.update((sessions) => {
		sessions.set("2", member);
		return true;
	});
	await send("restart");
	expect(member.yolo).toBeUndefined();
});

describe.each(["restart", "start-over"] as const)("a CLI %s", (action) => {
	it.each(sources)("keeps yolo set by %s", async (_name, source) => {
		const { session, send } = setup(source);
		await send(action, { keepYolo: true });
		expect(session.pendingRestart).toBeTypeOf("function");
		expect(session.yolo).toBe(source.session.yolo);
		expect(toSessionYolo(session)).toBe(true);
	});
});

it.each(sources)(
	"stays off after a daemon restart and can be switched back on (%s)",
	async (_name, source) => {
		const { session, send } = setup(source);
		await send("restart");
		const saved = persistedSessionSchema.parse(toPersistedSession(session));
		const restored = setup({
			config: source.config,
			session: restoreBase("1", saved),
		});
		expect(toSessionYolo(restored.session)).toBe(false);

		messageHandlers["set-yolo"](restored.client, restored.manager, {
			sessionId: "1",
			enabled: true,
		});
		expect(toSessionYolo(restored.session)).toBe(true);
	},
);

it.each(sources)(
	"is kept when the daemon itself resumes the session (%s)",
	(_name, source) => {
		const { session } = setup(source);
		expect(restartSession(session, new Set(), vi.fn())).toBe(true);
		expect(toSessionYolo(session)).toBe(true);
	},
);
