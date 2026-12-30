import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeSession } from "../../../../test/mothers/makeSession";
import { persistedSessionSchema } from "../persistedSessionSchema";
import { restartAndNotify } from "../restartAndNotify";
import { restartSession } from "../restartSession";
import { restoreBase } from "../restoreBase";
import { toPersistedSession } from "../toPersistedSession";
import type { Session } from "../types";
import { autopilotScheduler } from "./autopilotScheduler";
import { autopilotSessionState } from "./autopilotSessionState";
import { closeIdleAutopilotRoots } from "./closeIdleAutopilotRoots";

vi.mock("../daemonLog", () => ({ daemonLog: () => {} }));
vi.mock("../restartSession", () => ({ restartSession: vi.fn(() => true) }));
vi.mock("./loadAutopilotRecord", () => ({ loadAutopilotRecord: () => ({}) }));
vi.mock("./saveAutopilotRecord", () => ({ saveAutopilotRecord: () => {} }));
vi.mock("./listAutopilotTargets", () => ({
	listAutopilotTargets: () => [
		{
			cwd: "/repo",
			prompt: "/helm",
			intervalMinutes: 60,
			node: "mac",
			scheduledHere: true,
		},
	],
}));

const minutes = (count: number) => vi.advanceTimersByTimeAsync(count * 60_000);

describe("an autopilot root the user restarts", () => {
	let sessions: Map<string, Session>;
	let closed: string[];
	let stop: () => void;

	const root = () => sessions.get("5") as Session;
	const endTurn = () => {
		root().status = "waiting";
	};
	const restart = () => {
		const result = restartAndNotify(sessions, "5", new Set(), vi.fn(), vi.fn());
		if (result.ok) root().status = "running";
	};
	/* why: a close blocked by uncommitted changes leaves the card behind, stopped. */
	const close = (id: string) => {
		closed.push(id);
		(sessions.get(id) as Session).status = "stopped";
	};

	beforeEach(() => {
		vi.useFakeTimers();
		vi.mocked(restartSession).mockReturnValue(true);
		sessions = new Map();
		closed = [];
		stop = autopilotScheduler.start({
			localNode: () => "mac",
			sessionState: (id) => autopilotSessionState(sessions.get(id)),
			sessionLink: () => undefined,
			runItems: () => [],
			itemSessions: () => [],
			stopSession: () => {},
			promptSession: () => false,
			launch: () => {
				sessions.set("5", makeSession({ id: "5", autopilot: "5" }));
				return "5";
			},
			closeIdle: (keep) =>
				closeIdleAutopilotRoots([...sessions.values()], close, keep),
		});
	});

	afterEach(() => {
		stop();
		vi.useRealTimers();
	});

	const finishRun = async () => {
		endTurn();
		await minutes(1);
		expect(closed).toEqual(["5"]);
	};

	it("closes once its run finishes when nobody restarted it", async () => {
		await finishRun();
		expect(root().userRestarted).toBeUndefined();
	});

	it("stays open however many turns end after the restart", async () => {
		await finishRun();
		restart();
		for (let turn = 0; turn < 3; turn++) {
			endTurn();
			await minutes(5);
			root().status = "running";
			await minutes(1);
		}
		endTurn();
		await minutes(5);
		expect(closed).toEqual(["5"]);
		expect(root().status).toBe("waiting");
	});

	it("stays open after the daemon restarts", async () => {
		await finishRun();
		restart();
		const saved = persistedSessionSchema.parse(toPersistedSession(root()));
		sessions.set("5", makeSession(restoreBase("5", saved)));
		endTurn();
		await minutes(5);
		expect(closed).toEqual(["5"]);
	});

	it("is not marked by a daemon restore alone", async () => {
		await finishRun();
		const saved = persistedSessionSchema.parse(toPersistedSession(root()));
		sessions.set("5", makeSession(restoreBase("5", saved)));
		endTurn();
		await minutes(1);
		expect(closed).toEqual(["5", "5"]);
	});

	it("still closes when the restart came while its run was current", async () => {
		restart();
		expect(root().userRestarted).toBeUndefined();
		await finishRun();
	});

	it("is not marked when the restart fails", async () => {
		await finishRun();
		vi.mocked(restartSession).mockReturnValue(false);
		restart();
		expect(root().userRestarted).toBeUndefined();
	});

	it("leaves sessions the root started unmarked", () => {
		sessions.set("5", makeSession({ id: "5", autopilot: "4" }));
		restart();
		expect(root().userRestarted).toBeUndefined();
	});
});
