import type {
	CriterionKeyAction,
	CriterionKeyEvent,
} from "./CriterionKeyEvent";

export function criterionArrowFocus(
	visible: number[],
	index: number,
	{ key, shift, alt, ctrl, caret, text }: CriterionKeyEvent,
): CriterionKeyAction | null {
	if (alt || shift || ctrl) return null;
	const at = visible.indexOf(index);
	if (key === "ArrowUp" && caret === 0 && at > 0)
		return { kind: "focus", index: visible[at - 1] };
	if (key === "ArrowDown" && caret === text.length && at < visible.length - 1)
		return { kind: "focus", index: visible[at + 1] };
	return null;
}
