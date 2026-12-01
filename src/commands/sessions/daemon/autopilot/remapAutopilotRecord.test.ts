import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeSession } from "../../../../test/mothers/makeSession";
import type { Session } from "../types";
import type { AutopilotDeps } from "./AutopilotDeps";
import type { AutopilotStarted } from "./AutopilotStarted";
import { autopilotIdleMembers } from "./autopilotIdleMembers";
import {
	type AutopilotStore,
	createAutopilotStore,
} from "./createAutopilotStore";
import { nudgeIdleRunMembers } from "./nudgeIdleRunMembers";
import { remapAutopilotRecord } from "./remapAutopilotRecord";

vi.mock("../daemonLog", () => ({ daemonLog: vi.fn() }));

const startedAt = "2026-01-01T00:00:00Z";

describe("remapAutopilotRecord", () => {
	let dir: string;
	let path: string;
	let store: AutopilotStore;

	beforeEach(() => {
		dir = mkdtempSync(join(tmpdir(), "autopilot-remap-"));
		path = join(dir, "autopilot.json");
		store = createAutopilotStore(path);
	});

	afterEach(() => {
		vi.useRealTimers();
		rmSync(dir, { recursive: true, force: true });
	});

	it("rewrites the live run, follow-up and failure session ids and saves them", () => {
		store.update("/repo", (repo) => {
			repo.current = { sessionId: "10", startedAt };
			repo.followUp = {
				at: startedAt,
				requestedAt: startedAt,
				sessionId: "10",
			};
			repo.failure = { at: startedAt, reason: "x", sessionId: "11" };
		});

		remapAutopilotRecord(
			store,
			new Map([
				["10", "3"],
				["11", "4"],
			]),
		);

		const reloaded = createAutopilotStore(path);
		reloaded.load();
		expect(reloaded.repo("/repo")).toMatchObject({
			current: { sessionId: "3" },
			followUp: { sessionId: "3" },
			failure: { sessionId: "4" },
		});
	});

	it("clears a live run whose root was not restored", () => {
		store.update("/repo", (repo) => {
			repo.current = { sessionId: "10", startedAt };
		});

		remapAutopilotRecord(store, new Map([["11", "4"]]));

		expect(store.repo("/repo").current).toBeUndefined();
	});

	it("leaves a record whose run kept its id", () => {
		store.update("/repo", (repo) => {
			repo.current = { sessionId: "3", startedAt };
		});

		remapAutopilotRecord(store, new Map([["3", "3"]]));

		expect(store.repo("/repo").current?.sessionId).toBe("3");
	});

	it("never nudges a renumbered idle root while its started item runs", () => {
		vi.useFakeTimers();
		vi.setSystemTime(30 * 60_000);
		store.update("/repo", (repo) => {
			repo.current = {
				sessionId: "10",
				startedAt,
				summary: { checked: "c", decided: "d", started: "a1", next: "n" },
			};
		});
		const sessions: Session[] = [
			makeSession({
				id: "3",
				autopilot: "3",
				status: "waiting",
				waitingSince: 0,
			}),
			makeSession({ id: "4", autopilot: "3", status: "running" }),
		];
		const prompted: string[] = [];
		const deps = {
			idleMembers: (rootId: string) => autopilotIdleMembers(sessions, rootId),
			promptSession: (id: string) => {
				prompted.push(id);
				return true;
			},
			notify: () => {},
		} as unknown as AutopilotDeps;
		const started = { deps, nudges: new Map() } as unknown as AutopilotStarted;

		remapAutopilotRecord(
			store,
			new Map([
				["10", "3"],
				["11", "4"],
			]),
		);
		for (let tick = 0; tick < 4; tick++) {
			nudgeIdleRunMembers(store, started, "/repo");
			vi.advanceTimersByTime(3 * 60_000);
		}

		expect(prompted).toEqual([]);
		expect(store.repo("/repo")).toMatchObject({
			paused: false,
			current: { sessionId: "3" },
		});
		expect(store.repo("/repo").failure).toBeUndefined();
	});
});
