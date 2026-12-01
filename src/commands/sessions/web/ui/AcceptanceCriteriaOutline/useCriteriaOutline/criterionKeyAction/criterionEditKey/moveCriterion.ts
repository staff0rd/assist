import type { CriteriaEdit } from "../../../CriteriaEdit";
import { rowOrigins } from "../../../rowOrigins";
import { spliceBlock } from "../../../spliceBlock";
import type { AcceptanceCriterion } from "../../../../splitAcceptanceCriteria";
import { nextSibling, prevSibling, subtreeEnd } from "../../../subtreeEnd";

export function moveCriterion(
	items: AcceptanceCriterion[],
	index: number,
	delta: number,
): CriteriaEdit | null {
	const sibling =
		delta < 0 ? prevSibling(items, index) : nextSibling(items, index);
	if (sibling < 0) return null;
	const end = subtreeEnd(items, index);
	const at = delta < 0 ? sibling : subtreeEnd(items, sibling) - (end - index);
	return {
		items: spliceBlock(items, index, end, at),
		index: at,
		origins: spliceBlock(rowOrigins(items.length), index, end, at),
	};
}
