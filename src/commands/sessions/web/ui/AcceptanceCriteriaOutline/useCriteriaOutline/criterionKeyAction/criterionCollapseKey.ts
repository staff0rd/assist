import type {
	CriterionKeyAction,
	CriterionKeyEvent,
} from "./CriterionKeyEvent";
import type { AcceptanceCriterion } from "../../../splitAcceptanceCriteria";
import { subtreeEnd } from "../../subtreeEnd";

export function criterionCollapseKey(
	items: AcceptanceCriterion[],
	index: number,
	collapsed: ReadonlySet<number>,
	{ key, shift, alt, ctrl }: CriterionKeyEvent,
): CriterionKeyAction | null {
	if (!ctrl || alt || shift) return null;
	const hasChildren = subtreeEnd(items, index) > index + 1;
	if (key === "ArrowUp" && hasChildren && !collapsed.has(index))
		return { kind: "collapse", index, collapsed: true };
	if (key === "ArrowDown" && collapsed.has(index))
		return { kind: "collapse", index, collapsed: false };
	return null;
}
