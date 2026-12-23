import { describe, expect, it } from "vitest";
import { linkItemBoard, type BoardLinkItem } from "./linkItemBoard";

function onBoard(title: string, name: string, updatedAt: string) {
	return {
		project: { title },
		fieldValueByName: { name, color: "YELLOW" as const, updatedAt },
	};
}

const older = onBoard("Old", "Todo", "2026-08-28T06:03:40Z");
const newer = onBoard("New", "In Progress", "2026-12-21T07:11:20Z");

function openIssue(nodes: unknown[]): BoardLinkItem {
	return {
		__typename: "Issue",
		state: "OPEN",
		projectItems: { nodes },
	} as BoardLinkItem;
}

describe("linkItemBoard", () => {
	it.each([
		["last", [older, newer]],
		["first", [newer, older]],
	])("picks the most recently changed status when it is %s", (_, nodes) => {
		expect(linkItemBoard(openIssue(nodes))).toEqual({
			name: "In Progress",
			color: "YELLOW",
			project: "New",
		});
	});

	it("skips boards with no status", () => {
		const nodes = [
			null,
			{ project: { title: "Empty" }, fieldValueByName: null },
			{ project: { title: "Text field" }, fieldValueByName: {} },
			older,
		];
		expect(linkItemBoard(openIssue(nodes))?.project).toBe("Old");
	});

	it.each([
		["an issue on no board", openIssue([])],
		["a closed issue", { ...openIssue([newer]), state: "CLOSED" }],
		["a pull request", { __typename: "PullRequest", state: "OPEN" }],
		[
			"an issue whose projects were not read",
			{ ...openIssue([]), projectItems: undefined },
		],
		["a missing item", null],
	])("returns nothing for %s", (_, item) => {
		expect(linkItemBoard(item)).toBeUndefined();
	});
});
