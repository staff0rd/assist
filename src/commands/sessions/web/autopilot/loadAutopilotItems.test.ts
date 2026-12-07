import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createTestDb } from "../../../../shared/db/createTestDb";
import type { Db } from "../../../../shared/db/Db";
import { itemGitRefs, items, planPhases } from "../../../../shared/db/schema";
import type { AutopilotStatus } from "../../daemon/autopilot/AutopilotStatus";

let orm: Db;
let close: () => Promise<void>;

vi.mock("../../../backlog/shared", () => ({
	getReady: () => Promise.resolve({ orm }),
}));

import { loadAutopilotItems } from "./loadAutopilotItems";

function statusFor(ids: number[]): AutopilotStatus {
	return {
		cwd: process.cwd(),
		prompt: "",
		intervalMinutes: 30,
		node: null,
		localNode: "local",
		scheduledHere: true,
		paused: false,
		failure: null,
		running: null,
		nextTickAt: null,
		usageHold: null,
		followUp: null,
		lastTick: null,
		runs: [],
		items: ids.map((id) => ({
			id,
			startedAt: `2026-12-0${id}T00:00:00Z`,
			sessionId: id === 3 ? "s3" : null,
		})),
	};
}

async function addItem(id: number, status: "done" | "in-progress") {
	await orm
		.insert(items)
		.values({ id, origin: "test", name: `Item ${id}`, status });
	await orm.insert(planPhases).values([
		{ itemId: id, idx: 0, name: "Build" },
		{ itemId: id, idx: 1, name: "Review" },
	]);
}

describe("loadAutopilotItems", () => {
	beforeEach(async () => {
		({ orm, close } = await createTestDb());
	});

	afterEach(async () => {
		await close();
	});

	it("returns views in recorded order, skipping missing ids", async () => {
		await addItem(1, "done");
		await addItem(2, "done");
		await addItem(3, "in-progress");
		await orm.insert(itemGitRefs).values([
			{
				itemId: 1,
				kind: "commit",
				ref: "0000000000000000000000000000000000000001",
			},
			{
				itemId: 1,
				kind: "commit",
				ref: "0000000000000000000000000000000000000002",
			},
			{ itemId: 2, kind: "branch", ref: "feature" },
		]);

		const views = await loadAutopilotItems(statusFor([3, 9, 1, 2]));

		expect(views).toMatchObject([
			{
				id: 3,
				name: "Item 3",
				status: "in-progress",
				sessionId: "s3",
				commits: 0,
			},
			{ id: 1, name: "Item 1", status: "done", sessionId: null, commits: 2 },
			{ id: 2, name: "Item 2", status: "done", commits: 0 },
		]);
	});

	it("uses the same number of queries however many items are recorded", async () => {
		for (const id of [1, 2, 3, 4, 5]) await addItem(id, "done");
		const select = vi.spyOn(orm, "select");

		await loadAutopilotItems(statusFor([1]));
		const single = select.mock.calls.length;
		select.mockClear();
		await loadAutopilotItems(statusFor([1, 2, 3, 4, 5]));

		expect(select.mock.calls.length).toBe(single);
	});

	it("returns nothing when no items are recorded", async () => {
		const select = vi.spyOn(orm, "select");
		expect(await loadAutopilotItems(statusFor([]))).toEqual([]);
		expect(select).not.toHaveBeenCalled();
	});
});
