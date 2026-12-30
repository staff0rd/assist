import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { formatLocalTime } from "../../../../shared/formatLocalTime";
import { makeSession } from "../../../../test/mothers/makeSession";
import { applySdkTaskList } from "../applySdkTaskList";
import type { Session } from "../types";
import type { AutopilotDeps } from "./AutopilotDeps";
import { autopilotBackgroundHolds } from "./autopilotBackgroundHolds";
import { autopilotRunState } from "./autopilotRunState";
import { closeIdleAutopilotRoots } from "./closeIdleAutopilotRoots";
import { createAutopilotScheduler } from "./createAutopilotScheduler";
import {
	type AutopilotStore,
	createAutopilotStore,
} from "./createAutopilotStore";

const target = {
	cwd: "/repo",
	prompt: "/helm",
	intervalMinutes: 60,
	node: "mac",
	scheduledHere: true,
	predictions: undefined as { command: string } | undefined,
};
vi.mock("../daemonLog", () => ({ daemonLog: () => {} }));
vi.mock("./listAutopilotTargets", () => ({
	listAutopilotTargets: () => [target],
}));
vi.mock("./pollPredictions", () => ({ pollPredictions: async () => {} }));

const minutes = (count: number) => vi.advanceTimersByTimeAsync(count * 60_000);

/* why: replays session 5, launched 18:28 AEDT, waiting from 18:31 on a reading due 18:47. */
describe("an autopilot root waiting on its own background task", () => {
	let dir: string;
	let store: AutopilotStore;
	let scheduler: ReturnType<typeof createAutopilotScheduler>;
	let sessions: Session[];
	let prompts: { id: string; text: string }[];
	let closed: string[];
	let launched: number;
	let canPrompt: boolean;
	let stop: () => void;

	const find = (id: string) => sessions.find((s) => s.id === id);
	const root = () => find("5") as Session;
	const run = (id: string) => sessions.filter((s) => s.autopilot === id);
	const repo = () => store.repo(target.cwd);
	const setTasks = (session: Session, tasks: string[]) =>
		applySdkTaskList(session, { kind: "background", tasks });
	const endTurn = (session: Session) => {
		session.status = "waiting";
		session.waitingSince = Date.now();
	};
	const startWait = async () => {
		await minutes(3);
		setTasks(root(), ["sleep 960"]);
		endTurn(root());
	};
	const recordSummary = () =>
		scheduler.recordSummary("5", {
			checked: "a",
			decided: "b",
			started: "none",
			next: "c",
		});

	beforeEach(() => {
		vi.useFakeTimers();
		vi.setSystemTime(new Date("2026-12-30T07:28:00Z"));
		dir = mkdtempSync(join(tmpdir(), "autopilot-root-wait-"));
		store = createAutopilotStore(join(dir, "autopilot.json"));
		target.predictions = undefined;
		sessions = [];
		prompts = [];
		closed = [];
		launched = 0;
		canPrompt = true;
		scheduler = createAutopilotScheduler(store);
		const deps: AutopilotDeps = {
			localNode: () => "mac",
			sessionState: (id) => autopilotRunState(find(id), run(id)),
			sessionLink: () => undefined,
			runItems: () => [],
			itemSessions: () => [],
			backgroundHolds: (id) =>
				autopilotBackgroundHolds(find(id), run(id), Date.now()),
			stopSession: () => {},
			promptSession: (id, text) => {
				prompts.push({ id, text });
				return canPrompt;
			},
			launch: () => {
				const id = String(5 + launched++);
				sessions.push(makeSession({ id, autopilot: id, status: "running" }));
				return id;
			},
			closeIdle: (keep) =>
				closeIdleAutopilotRoots(
					sessions,
					(id) => {
						closed.push(id);
						(find(id) as Session).status = "stopped";
					},
					keep,
				),
		};
		stop = scheduler.start(deps);
	});

	afterEach(() => {
		stop();
		vi.useRealTimers();
		rmSync(dir, { recursive: true, force: true });
	});

	it("is left running until the wait ends, then summarised, recorded and closed", async () => {
		await startWait();
		await minutes(15);
		expect(prompts).toEqual([]);
		expect(closed).toEqual([]);
		expect(repo().current?.sessionId).toBe("5");

		setTasks(root(), []);
		root().status = "running";
		await minutes(2);
		expect(prompts).toEqual([]);

		endTurn(root());
		await minutes(1);
		expect(prompts).toHaveLength(1);
		expect(prompts[0].text).toContain("Before this autopilot run ends");
		expect(closed).toEqual([]);

		recordSummary();
		await minutes(1);
		expect(repo().ticks.at(-1)).toMatchObject({
			outcome: "finished",
			sessionId: "5",
			summary: { next: "c" },
		});
		expect(closed).toEqual(["5"]);
	});

	it("keeps a run that already recorded its summary open for the wait", async () => {
		recordSummary();
		await startWait();
		await minutes(15);
		expect(repo().current?.sessionId).toBe("5");
		expect(closed).toEqual([]);
	});

	it("is asked once to hand its check over when a tick is due", async () => {
		await startWait();
		await minutes(57);
		expect(prompts.map((p) => p.id)).toEqual(["5"]);
		const [{ text }] = prompts;
		expect(text).toContain("running 57m");
		expect(text).toContain(
			`The next tick runs at ${formatLocalTime("2026-12-30T09:28:00.000Z")}.`,
		);
		expect(text).toContain("commit your work");
		expect(text).toContain("record the pending check in the run summary");
		expect(text).toContain("assist autopilot summary");
		expect(text).not.toContain("backlog");
		expect(repo().ticks.at(-1)?.reason).toBe(
			"run held by a background wait (5 task age 57m); asked it to hand its check to the next tick",
		);

		setTasks(root(), []);
		recordSummary();
		await minutes(1);
		expect(closed).toEqual(["5"]);
		await minutes(59);
		expect(launched).toBe(2);
		expect(prompts).toHaveLength(1);
		expect(repo().paused).toBe(false);
	});

	it("names the polled predictions in the hand-off when the repo has them", async () => {
		target.predictions = { command: "pnpm predictions" };
		await startWait();
		await minutes(57);
		expect(prompts[0].text).toContain("The daemon polls `pnpm predictions`");
	});

	it("pauses when it still holds the run at the following tick", async () => {
		await startWait();
		await minutes(116);
		expect(repo().paused).toBe(false);
		await minutes(1);
		expect(prompts).toHaveLength(1);
		expect(launched).toBe(1);
		expect(closed).toEqual([]);
		expect(repo()).toMatchObject({
			paused: true,
			failure: {
				sessionId: "5",
				reason:
					"the autopilot session kept the run open on a background task (running 1h57m) after autopilot asked it to hand its check to the next tick",
			},
		});
	});

	it("pauses when it can't take the hand-off", async () => {
		canPrompt = false;
		await startWait();
		await minutes(57);
		expect(repo().failure?.reason).toBe(
			"the autopilot session holds the run open on a background task (running 57m) and could not take autopilot's hand-off prompt",
		);
	});

	it("is asked along with a backlog run that is also waiting", async () => {
		await startWait();
		const member = makeSession({
			id: "50",
			autopilot: "5",
			activity: { itemId: 1921 } as Session["activity"],
		});
		sessions.push(member);
		setTasks(member, ["sleep 960"]);
		endTurn(member);
		await minutes(57);
		expect(prompts.map((p) => p.id)).toEqual(["5", "50"]);
		expect(prompts[1].text).toContain("assist backlog comment a1921");
	});

	it("is not asked while a backlog run is working", async () => {
		await startWait();
		sessions.push(makeSession({ id: "50", autopilot: "5", status: "running" }));
		await minutes(57);
		expect(prompts).toEqual([]);
		expect(repo().ticks.at(-1)?.reason).toBe("5 still live");
	});

	it("is not asked while a permission prompt is open", async () => {
		await startWait();
		root().permissionActive = true;
		await minutes(57);
		expect(prompts).toEqual([]);
		expect(repo().ticks.at(-1)?.reason).toBe("5 still live");
	});
});
