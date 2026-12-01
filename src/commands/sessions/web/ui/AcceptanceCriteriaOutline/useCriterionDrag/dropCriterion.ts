import type { CriteriaEdit } from "../CriteriaEdit";
import { normaliseDepths } from "../../normaliseDepths";
import { rowOrigins } from "../rowOrigins";
import { spliceBlock } from "../spliceBlock";
import type { AcceptanceCriterion } from "../../splitAcceptanceCriteria";
import { subtreeEnd } from "../subtreeEnd";

export function dropCriterion(
	items: AcceptanceCriterion[],
	from: number,
	target: number,
	depth: number,
): CriteriaEdit {
	const end = subtreeEnd(items, from);
	const shift = depth - items[from].depth;
	const shifted = items.map((item, i) =>
		i >= from && i < end
			? { ...item, depth: Math.max(0, item.depth + shift) }
			: item,
	);
	const at = target > from ? target - (end - from) : target;
	return {
		items: normaliseDepths(spliceBlock(shifted, from, end, at)),
		index: at,
		origins: spliceBlock(rowOrigins(items.length), from, end, at),
	};
}
