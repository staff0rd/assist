import { describe, expect, it } from "vitest";
import type { AutopilotItemView } from "../../../../../autopilot/AutopilotItemView";
import { pageDelivered } from "./pageDelivered";

const item = (
	id: number,
	status: AutopilotItemView["status"],
): AutopilotItemView => ({
	id,
	name: `item ${id}`,
	status,
	sessionId: null,
	startedAt: "t",
	phase: 1,
	totalPhases: 1,
	donePhases: 1,
	remaining: [],
	commits: 0,
	insertions: 0,
	deletions: 0,
});

const ids = (items: AutopilotItemView[]) => items.map((i) => i.id);

describe("pageDelivered", () => {
	const items = [
		item(1, "done"),
		item(2, "in-progress"),
		item(3, "wontdo"),
		item(4, "done"),
		item(5, "todo"),
	];

	it("pins stalled items first, then the newest finished up to the limit", () => {
		const { shown, hasMore } = pageDelivered(items, 2, false);
		expect(ids(shown)).toEqual([2, 5, 1, 3]);
		expect(hasMore).toBe(true);
	});

	it("shows every item when all is set", () => {
		expect(ids(pageDelivered(items, 2, true).shown)).toEqual([2, 5, 1, 3, 4]);
	});

	it("reports no more when finished items fit the limit", () => {
		expect(pageDelivered(items, 3, false).hasMore).toBe(false);
		expect(pageDelivered(items, 4, false).hasMore).toBe(false);
	});
});
