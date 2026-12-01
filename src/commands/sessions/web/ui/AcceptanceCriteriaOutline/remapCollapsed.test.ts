import { describe, expect, it } from "vitest";
import type { AcceptanceCriterion } from "../splitAcceptanceCriteria";
import { remapCollapsed } from "./remapCollapsed";
import { moveCriterion } from "./useCriteriaOutline/criterionKeyAction/criterionEditKey/moveCriterion";
import { criterionKeyAction } from "./useCriteriaOutline/criterionKeyAction";
import { insertCriterion } from "./useCriteriaOutline/insertCriterion";
import { removeCriterion } from "./useCriteriaOutline/removeCriterion";
import { dropCriterion } from "./useCriterionDrag/dropCriterion";

const outline = (...spec: [number, string][]): AcceptanceCriterion[] =>
	spec.map(([depth, text]) => ({ depth, text }));

const remapped = (
	collapsed: number[],
	edit: Parameters<typeof remapCollapsed>[1] | null,
) => {
	if (!edit) throw new Error("expected an edit");
	return [...remapCollapsed(new Set(collapsed), edit)].sort((a, b) => a - b);
};

const tab = (
	items: AcceptanceCriterion[],
	index: number,
	collapsed: number[],
	shift = false,
) => {
	const action = criterionKeyAction(items, index, new Set(collapsed), {
		key: "Tab",
		shift,
		alt: false,
		ctrl: false,
		caret: 0,
		text: items[index].text,
	});
	if (action?.kind !== "edit") throw new Error("expected an edit");
	return action.edit;
};

describe("remapCollapsed", () => {
	const items = outline([0, "a"], [0, "b"], [1, "b1"], [0, "c"], [1, "c1"]);

	it("shifts collapsed rows past a row inserted above them", () => {
		const edit = insertCriterion(items, 0, new Set(), { head: "a", tail: "" });
		expect(remapped([1, 3], edit)).toEqual([2, 4]);
	});

	it("shifts collapsed rows back past a removed row", () => {
		expect(remapped([1, 3], removeCriterion(items, 0, new Set()))).toEqual([
			0, 2,
		]);
	});

	it("drops the collapse of a removed row whose children are promoted", () => {
		expect(remapped([1, 3], removeCriterion(items, 1, new Set([1])))).toEqual([
			2,
		]);
	});

	it("keeps a collapsed row collapsed when Alt+Arrow moves it", () => {
		expect(remapped([3], moveCriterion(items, 3, -1))).toEqual([1]);
		expect(remapped([1], moveCriterion(items, 1, 1))).toEqual([3]);
	});

	it("keeps a collapsed row collapsed when it is dropped elsewhere", () => {
		expect(remapped([3], dropCriterion(items, 3, 0, 0))).toEqual([0]);
	});

	it("drops the collapse of a row that no longer has children", () => {
		const shallow = outline([0, "a"], [1, "a1"], [0, "b"]);
		expect(remapped([0], tab(shallow, 1, [], true))).toEqual([]);
	});

	it("keeps collapsed rows in place when a sibling is outdented", () => {
		const nested = outline(
			[0, "a"],
			[1, "a1"],
			[1, "a2"],
			[2, "a2a"],
			[0, "b"],
			[1, "b1"],
		);
		expect(remapped([2, 4], tab(nested, 1, [2], true))).toEqual([2, 4]);
	});

	it("expands a collapsed parent when a row is indented under it", () => {
		expect(remapped([1], tab(items, 3, [1]))).toEqual([]);
	});

	it("expands a collapsed row when a dragged row lands inside it", () => {
		expect(remapped([1], dropCriterion(items, 3, 3, 1))).toEqual([]);
	});
});

describe("Enter on a collapsed row", () => {
	const items = outline([0, "a"], [1, "a1"], [2, "a1a"], [0, "b"]);
	const enter = (collapsed: number[], caret: number) => {
		const action = criterionKeyAction(items, 0, new Set(collapsed), {
			key: "Enter",
			shift: false,
			alt: false,
			ctrl: false,
			caret,
			text: "a",
		});
		if (action?.kind !== "edit") throw new Error("expected an edit");
		return action.edit;
	};

	it("adds the new sibling after the row's hidden children", () => {
		const edit = enter([0], 1);
		expect(edit.items.map((item) => `${item.depth}:${item.text}`)).toEqual([
			"0:a",
			"1:a1",
			"2:a1a",
			"0:",
			"0:b",
		]);
		expect(edit.index).toBe(3);
		expect(remapped([0], edit)).toEqual([0]);
	});

	it("still adds the row straight below an expanded row", () => {
		expect(enter([], 1).index).toBe(1);
	});
});

describe("removing a row below a collapsed one", () => {
	it("focuses the collapsed row rather than its hidden last child", () => {
		const items = outline([0, "a"], [1, "a1"], [0, ""]);
		const edit = removeCriterion(items, 2, new Set([0]));
		expect(edit.index).toBe(0);
		expect(remapped([0], edit)).toEqual([0]);
	});
});
