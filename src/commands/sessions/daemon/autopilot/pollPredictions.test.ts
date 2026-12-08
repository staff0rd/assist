import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AutopilotDeps } from "./AutopilotDeps";
import type { AutopilotStarted } from "./AutopilotStarted";
import type { Prediction } from "./AutopilotRecord";
import { autopilotStatusOf } from "./autopilotStatusOf";
import { createAutopilotRuns } from "./createAutopilotRuns";
import {
	type AutopilotStore,
	createAutopilotStore,
} from "./createAutopilotStore";
import { pollPredictions } from "./pollPredictions";
import type { AutopilotTarget } from "./readAutopilotTarget";
import { wakeOnPredictions } from "./wakeOnPredictions";

vi.mock("../daemonLog", () => ({ daemonLog: () => {} }));

describe("pollPredictions", () => {
	let dir: string;
	let store: AutopilotStore;
	let started: AutopilotStarted;
	let target: AutopilotTarget;
	let prompts: string[];
	let live: boolean;

	const report = (predictions: Prediction[] | string) =>
		writeFileSync(
			join(dir, "predictions.json"),
			typeof predictions === "string"
				? predictions
				: JSON.stringify(predictions),
		);
	const poll = async () => {
		store.update(target.cwd, (repo) => {
			if (repo.predictions) repo.predictions.polledAt = undefined;
		});
		await pollPredictions(store, target, () =>
			wakeOnPredictions(store, started, target),
		);
	};

	beforeEach(() => {
		dir = mkdtempSync(join(tmpdir(), "autopilot-predictions-"));
		store = createAutopilotStore(join(dir, "autopilot.json"));
		prompts = [];
		live = false;
		target = {
			cwd: dir,
			prompt: "/helm",
			intervalMinutes: 60,
			scheduledHere: true,
			predictions: { command: "cat predictions.json", pollMinutes: 5 },
		};
		const deps = {
			localNode: () => "mac",
			sessionState: () => (live ? "live" : "ended"),
			sessionLink: () => undefined,
			runItems: () => [],
			stopSession: () => {},
			promptSession: () => false,
			itemSessions: () => [],
			launch: (launched: AutopilotTarget) => {
				prompts.push(launched.prompt);
				return `s${prompts.length}`;
			},
		} satisfies AutopilotDeps;
		started = {
			deps,
			runs: createAutopilotRuns(store, deps),
			items: { refresh: () => {} } as unknown as AutopilotStarted["items"],
			nudges: new Map(),
		};
		report([
			{ id: "p1", status: "pending", detail: "waiting on reset" },
			{ id: "p2", status: "pending" },
		]);
	});

	afterEach(() => rmSync(dir, { recursive: true, force: true }));

	it("launches a tick naming a prediction that moved to pass or fail", async () => {
		await poll();
		expect(prompts).toEqual([]);
		report([
			{ id: "p1", status: "pass", detail: "usage reset at 14:00" },
			{ id: "p2", status: "pending" },
		]);
		await poll();
		expect(prompts).toHaveLength(1);
		expect(prompts[0]).toContain("/helm");
		expect(prompts[0]).toContain("p1: pass — usage reset at 14:00");
		expect(prompts[0]).not.toContain("p2");
		expect(store.repo(dir).ticks.at(-1)).toMatchObject({
			outcome: "launched",
			trigger: "prediction",
		});
	});

	it("launches nothing when no status changes", async () => {
		await poll();
		await poll();
		expect(prompts).toEqual([]);
		expect(store.repo(dir).predictions?.statuses).toEqual({
			p1: "pending",
			p2: "pending",
		});
	});

	it("records an error and launches nothing on invalid JSON", async () => {
		await poll();
		report("not json");
		await poll();
		expect(prompts).toEqual([]);
		expect(store.repo(dir).predictions?.error?.reason).toMatch(
			/not valid JSON/,
		);
		expect(store.repo(dir).predictions?.statuses.p1).toBe("pending");
	});

	it("records an error and launches nothing when the command fails", async () => {
		target.predictions = { command: "exit 3", pollMinutes: 5 };
		await poll();
		expect(prompts).toEqual([]);
		expect(store.repo(dir).predictions?.error?.reason).toMatch(/exited 3/);
	});

	it("does not run again before the poll interval elapses", async () => {
		await poll();
		report([{ id: "p1", status: "fail" }]);
		await pollPredictions(store, target, () =>
			wakeOnPredictions(store, started, target),
		);
		expect(store.repo(dir).predictions?.statuses.p1).toBe("pending");
	});

	it("holds the wake while a run is live and launches once it ends", async () => {
		await poll();
		live = true;
		store.update(dir, (repo) => {
			repo.current = { sessionId: "s0", startedAt: new Date().toISOString() };
		});
		report([{ id: "p1", status: "fail", detail: "still throttled" }]);
		await poll();
		expect(prompts).toEqual([]);
		live = false;
		expect(wakeOnPredictions(store, started, target)).toBe(true);
		expect(prompts[0]).toContain("p1: fail — still throttled");
		expect(wakeOnPredictions(store, started, target)).toBe(false);
	});

	it("surfaces the last poll and its error in the status", async () => {
		await poll();
		report("not json");
		await poll();
		const { predictions } = autopilotStatusOf(
			target,
			"mac",
			store,
			started.runs,
			started.deps,
		);
		expect(predictions).toMatchObject({
			command: "cat predictions.json",
			polledAt: expect.any(String),
			statuses: { p1: "pending", p2: "pending" },
			error: { reason: expect.stringMatching(/not valid JSON/) },
		});
	});
});
