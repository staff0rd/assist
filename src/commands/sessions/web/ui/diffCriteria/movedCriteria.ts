import { criterionAncestors } from "../AcceptanceCriteriaOutline/criterionAncestors";
import type { AcceptanceCriterion } from "../splitAcceptanceCriteria";
import type { CriterionLink } from "./CriterionLink";
import { longestIncreasing } from "./longestIncreasing";

const ROOT = -1;

/** Criteria whose level, parent or order among their siblings changed. One that
 * is only renumbered because others came or went has not moved. */
export function movedCriteria(
	was: AcceptanceCriterion[],
	now: AcceptanceCriterion[],
	links: CriterionLink[],
): Set<number> {
	const moved = new Set<number>();
	const siblings = new Map<number, { index: number; old: number }[]>();
	links.forEach((old, index) => {
		if (old === null) return;
		const [parent] = criterionAncestors(now, index);
		const parentLink = parent === undefined ? ROOT : links[parent];
		const oldParent = criterionAncestors(was, old)[0] ?? ROOT;
		if (now[index].depth !== was[old].depth || parentLink !== oldParent) {
			moved.add(index);
			return;
		}
		const group = siblings.get(oldParent) ?? [];
		siblings.set(oldParent, [...group, { index, old }]);
	});
	for (const group of siblings.values()) {
		const inOrder = longestIncreasing(group.map(({ old }) => old));
		group.forEach(({ index }, i) => {
			if (!inOrder.has(i)) moved.add(index);
		});
	}
	return moved;
}
