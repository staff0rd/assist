import type { AcceptanceCriterion } from "../splitAcceptanceCriteria";

export function criterionAncestors(
	items: AcceptanceCriterion[],
	index: number,
): number[] {
	const ancestors: number[] = [];
	let depth = items[index]?.depth ?? 0;
	for (let i = index - 1; i >= 0 && depth > 0; i -= 1) {
		if (items[i].depth < depth) {
			ancestors.push(i);
			depth = items[i].depth;
		}
	}
	return ancestors;
}
