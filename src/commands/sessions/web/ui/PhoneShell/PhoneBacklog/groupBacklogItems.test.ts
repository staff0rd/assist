import { describe, expect, it } from "vitest";
import type { BacklogItemSummary } from "../../../../../backlog/web/ui/types";
import { groupBacklogItems } from "./groupBacklogItems";

const item = (
	id: number,
	name: string,
	status: BacklogItemSummary["status"],
): BacklogItemSummary => ({ id, name, status, type: "story", starred: false });

const items = [
	item(6, "Retired importer", "wontdo"),
	item(5, "Phone filter", "done"),
	item(4, "Old filter", "done"),
	item(3, "Diff tree scroll", "todo"),
	item(2, "Capacitor iOS app", "in-progress"),
	item(1, "Daemon log rotation", "todo"),
];

const summarize = (sections: ReturnType<typeof groupBacklogItems>) =>
	sections.map(({ label, items }) => [label, items.map((i) => i.id)]);

describe("groupBacklogItems", () => {
	it("shows In progress then Todo for the todo filter", () => {
		expect(summarize(groupBacklogItems(items, "todo", ""))).toEqual([
			["In progress", [2]],
			["Todo", [3, 1]],
		]);
	});

	it("shows Done then Won't do, newest first, for the done filter", () => {
		expect(summarize(groupBacklogItems(items, "done", ""))).toEqual([
			["Done", [5, 4]],
			["Won't do", [6]],
		]);
	});

	it("shows every status section for the all filter", () => {
		expect(summarize(groupBacklogItems(items, "all", ""))).toEqual([
			["In progress", [2]],
			["Todo", [3, 1]],
			["Done", [5, 4]],
			["Won't do", [6]],
		]);
	});

	it("drops sections with no items", () => {
		const open = items.filter((i) => i.status !== "wontdo");
		expect(groupBacklogItems(open, "done", "").map((s) => s.label)).toEqual([
			"Done",
		]);
	});

	it("filters by name or item id", () => {
		expect(summarize(groupBacklogItems(items, "todo", "diff"))).toEqual([
			["Todo", [3]],
		]);
		expect(summarize(groupBacklogItems(items, "todo", "a1"))).toEqual([
			["Todo", [1]],
		]);
	});

	it("searches within the selected filter", () => {
		expect(summarize(groupBacklogItems(items, "done", "filter"))).toEqual([
			["Done", [5, 4]],
		]);
		expect(groupBacklogItems(items, "done", "diff")).toEqual([]);
	});
});
