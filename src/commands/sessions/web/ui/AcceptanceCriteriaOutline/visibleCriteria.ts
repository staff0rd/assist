import type { AcceptanceCriterion } from "../splitAcceptanceCriteria";
import { subtreeEnd } from "./subtreeEnd";

export function visibleCriteria(
	items: AcceptanceCriterion[],
	collapsed: ReadonlySet<number>,
): number[] {
	const visible: number[] = [];
	let i = 0;
	while (i < items.length) {
		visible.push(i);
		i = collapsed.has(i) ? subtreeEnd(items, i) : i + 1;
	}
	return visible;
}
