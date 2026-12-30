import { beforeEach, describe, expect, it, vi } from "vitest";
import { makePty } from "../../../test/mothers/makePty";
import { makeSession } from "../../../test/mothers/makeSession";
import { buildReviewYoloOffMessage } from "../../backlog/buildReviewYoloOffMessage";
import { buildReviewYoloOnMessage } from "../../backlog/buildReviewYoloOnMessage";

const spawn = vi.hoisted(() => vi.fn());
const spawnDirect = vi.hoisted(() => vi.fn());

vi.mock("./daemonLog", () => ({ daemonLog: vi.fn(), relayDaemonLog: vi.fn() }));
vi.mock("./yoloEnabled", () => ({ yoloEnabled: () => false }));
vi.mock("./killPtyTree", () => ({ killPtyTree: vi.fn() }));
vi.mock("./rebindAfterRespawn", () => ({ rebindAfterRespawn: vi.fn() }));
vi.mock("./hasTranscriptOnDisk", () => ({
	hasTranscriptOnDisk: () => true,
}));
vi.mock("./spawnAssistProcess", () => ({ spawnAssistProcess: spawn }));
vi.mock("./sdk/claude/spawnClaudeSdk", () => ({ spawnClaudeSdk: spawnDirect }));
vi.mock("./haltSdkTurn", () => ({ haltSdkTurn: async () => {} }));
vi.mock("@anthropic-ai/claude-agent-sdk", () => ({
	forkSession: async () => ({ sessionId: "forked" }),
}));
vi.mock("./loadPersistedSessions", () => ({
	loadPersistedSessions: () => [],
	persistLiveSessions: vi.fn(),
}));
vi.mock("./loadActiveSelection", () => ({
	loadActiveSelection: () => ({}),
	saveActiveSelection: vi.fn(),
}));

import { messageHandlers } from "./messageHandlers";
import { SessionManager } from "./SessionManager";
import type { Session } from "./types";

type Action = "restart" | "start-over" | "rewind";

const off = buildReviewYoloOffMessage();
const stopped = { status: "done", pty: null } as const;

async function act(
	action: Action,
	overrides: Partial<Session>,
	extra = {},
	beforeExit?: (manager: SessionManager, client: { send: () => void }) => void,
) {
	const session = makeSession({
		id: "1",
		status: "waiting",
		commandType: "assist",
		assistArgs: ["backlog", "run", "42"],
		harness: "claude-sdk",
		cwd: "/repo",
		claudeSessionId: "old",
		reviewStarted: true,
		yolo: true,
		pty: makePty().pty,
		...overrides,
	});
	const manager = new SessionManager();
	manager.update((sessions) => {
		sessions.set("1", session);
		return true;
	});
	const client = { send: vi.fn() };
	messageHandlers[action](client, manager, {
		type: action,
		sessionId: "1",
		requestId: "r",
		rewindTo: "m2",
		...extra,
	});
	await vi.waitFor(() =>
		expect(client.send).toHaveBeenCalledWith(
			expect.stringContaining('"ok":true'),
		),
	);
	beforeExit?.(manager, client);
	session.pendingRestart?.();
	return session;
}

const sentEnv = () => {
	expect(spawn).toHaveBeenCalledOnce();
	return spawn.mock.calls[0][3];
};

beforeEach(() => {
	vi.clearAllMocks();
	spawn.mockImplementation(() => makePty().pty);
	spawnDirect.mockImplementation(() => makePty().pty);
});

describe.each(["restart", "rewind"] as const)("a Review %s", (action) => {
	it.each([
		["the toggle", { yolo: true }],
		["autopilot", { yolo: undefined, autopilot: "1" }],
	])(
		"resumes an idle session with yolo from %s by telling it yolo is off",
		async (_name, source) => {
			const session = await act(action, source);
			expect(sentEnv()).toEqual({ ASSIST_RESUME_PROMPT: off });
			expect(session.status).toBe("running");
			expect(session.yolo).toBe(false);
		},
	);

	it.each([
		["working", { status: "running" } as const],
		["stopped", stopped],
	])("tells a %s session before it carries on", async (_name, state) => {
		await act(action, state);
		const prompt = sentEnv().ASSIST_RESUME_PROMPT;
		expect(prompt.startsWith(off)).toBe(true);
		expect(prompt).toContain("Continue from where you left off.");
	});

	it("says nothing when yolo was already off", async () => {
		await act(action, { yolo: false });
		expect(sentEnv()).toEqual({ ASSIST_RESUME_IDLE: "1" });
	});

	it("says nothing outside Review", async () => {
		await act(action, { reviewStarted: false });
		expect(sentEnv()).toEqual({ ASSIST_RESUME_IDLE: "1" });
	});

	it("tells a conversation resumed without a run", async () => {
		await act(action, { commandType: "claude", assistArgs: undefined });
		expect(spawnDirect).toHaveBeenCalledWith(
			expect.objectContaining({ prompt: off }),
		);
	});
});

it.each([
	["running", {}],
	["stopped", stopped],
])("says nothing when a %s session starts over", async (_name, state) => {
	await act("start-over", state);
	expect(sentEnv()).toBeUndefined();
});

it("says nothing on a CLI restart, which keeps yolo", async () => {
	await act("restart", {}, { keepYolo: true });
	expect(sentEnv()).toEqual({ ASSIST_RESUME_IDLE: "1" });
});

it.each(["restart", "start-over"] as const)(
	"drops a queued switch-on message on %s",
	async (action) => {
		const session = await act(action, {
			status: "running",
			pendingDeferredResults: ["other", buildReviewYoloOnMessage()],
		});
		expect(session.pendingDeferredResults).toEqual(["other"]);
	},
);

describe("a second restart before the old process has gone", () => {
	const restartTwice = (second: object, overrides: Partial<Session> = {}) =>
		act("restart", overrides, {}, (manager, client) =>
			messageHandlers.restart(client, manager, {
				type: "restart",
				sessionId: "1",
				...second,
			}),
		);

	it.each([
		["user", {}],
		["CLI", { keepYolo: true }],
	])("still tells the Review yolo is off (%s)", async (_name, second) => {
		const session = await restartTwice(second);
		expect(sentEnv()).toEqual({ ASSIST_RESUME_PROMPT: off });
		expect(session.yolo).toBe(false);
	});

	it.each([
		["user", {}],
		["CLI", { keepYolo: true }],
	])("puts yolo back when the start fails (%s)", async (_name, second) => {
		spawn.mockImplementation(() => {
			throw new Error("no such directory");
		});
		const session = await restartTwice(second);
		expect(session.error).toBe("no such directory");
		expect(session.yolo).toBe(true);
	});
});
