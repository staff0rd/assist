import type { CriteriaEdit } from "../../CriteriaEdit";
import type { CriterionCaret } from "../../CriterionFocus";
import type {
	CriterionKeyAction,
	CriterionKeyEvent,
} from "./CriterionKeyEvent";
import { insertCriterion } from "../insertCriterion";
import { moveCriterion } from "./criterionEditKey/moveCriterion";
import { removeCriterion } from "../removeCriterion";
import { shiftCriterionDepth } from "./criterionEditKey/shiftCriterionDepth";
import { rowOrigins } from "../../rowOrigins";
import type { AcceptanceCriterion } from "../../../splitAcceptanceCriteria";

function edit(
	value: CriteriaEdit | null,
	caret: CriterionCaret,
): CriterionKeyAction | null {
	return value ? { kind: "edit", edit: value, caret } : null;
}

function split(
	items: AcceptanceCriterion[],
	index: number,
	collapsed: ReadonlySet<number>,
	{ caret, text }: CriterionKeyEvent,
): CriterionKeyAction | null {
	const parts = { head: text.slice(0, caret), tail: text.slice(caret) };
	return edit(insertCriterion(items, index, collapsed, parts), "start");
}

function reindent(
	items: AcceptanceCriterion[],
	index: number,
	{ shift, caret }: CriterionKeyEvent,
): CriterionKeyAction | null {
	const shifted = shiftCriterionDepth(items, index, shift ? -1 : 1);
	return edit(
		shifted
			? { items: shifted, index, origins: rowOrigins(items.length) }
			: null,
		caret,
	);
}

export function criterionEditKey(
	items: AcceptanceCriterion[],
	index: number,
	collapsed: ReadonlySet<number>,
	event: CriterionKeyEvent,
): CriterionKeyAction | null {
	const { key, shift, alt, caret, text } = event;
	if (key === "Enter" && !shift) return split(items, index, collapsed, event);
	if (key === "Tab") return reindent(items, index, event);
	if (alt && (key === "ArrowUp" || key === "ArrowDown"))
		return edit(moveCriterion(items, index, key === "ArrowUp" ? -1 : 1), caret);
	if (key === "Backspace" && caret === 0 && text === "")
		return edit(removeCriterion(items, index, collapsed), "end");
	return null;
}
