import type { CriteriaEdit } from "../CriteriaEdit";
import { normaliseDepths } from "../../normaliseDepths";
import { rowOrigins } from "../rowOrigins";
import type { AcceptanceCriterion } from "../../splitAcceptanceCriteria";
import { subtreeEnd } from "../subtreeEnd";
import { visibleCriteria } from "../visibleCriteria";

export function removeCriterion(
	items: AcceptanceCriterion[],
	index: number,
	collapsed: ReadonlySet<number>,
): CriteriaEdit {
	const end = subtreeEnd(items, index);
	const kept = items
		.map((item, i) =>
			i > index && i < end ? { ...item, depth: item.depth - 1 } : item,
		)
		.filter((_, i) => i !== index);
	return {
		items: normaliseDepths(kept),
		index: Math.max(
			0,
			...visibleCriteria(items, collapsed).filter((i) => i < index),
		),
		origins:
			kept.length > 0
				? rowOrigins(items.length).filter((i) => i !== index)
				: [null],
	};
}
