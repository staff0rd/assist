import type {
	CriterionKeyAction,
	CriterionKeyEvent,
} from "./criterionKeyAction/CriterionKeyEvent";
import { criterionArrowFocus } from "./criterionKeyAction/criterionArrowFocus";
import { criterionCollapseKey } from "./criterionKeyAction/criterionCollapseKey";
import { criterionEditKey } from "./criterionKeyAction/criterionEditKey";
import type { AcceptanceCriterion } from "../../splitAcceptanceCriteria";
import { visibleCriteria } from "../visibleCriteria";

export function criterionKeyAction(
	items: AcceptanceCriterion[],
	index: number,
	collapsed: ReadonlySet<number>,
	event: CriterionKeyEvent,
): CriterionKeyAction | null {
	return (
		criterionCollapseKey(items, index, collapsed, event) ??
		criterionEditKey(items, index, collapsed, event) ??
		criterionArrowFocus(visibleCriteria(items, collapsed), index, event)
	);
}
