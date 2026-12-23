import { criterionAncestors } from "../../AcceptanceCriteriaOutline/criterionAncestors";
import { subtreeEnd } from "../../AcceptanceCriteriaOutline/subtreeEnd";
import type { AcceptanceCriterion } from "../../splitAcceptanceCriteria";
import type { CriterionLink } from "../CriterionLink";
import { longestIncreasing } from "../longestIncreasing";

/** Finds the current criterion that a removed one followed, or -1. It is
 * within what the removed one was under, or else one that kept its order. */
export function criterionAnchors(
	was: AcceptanceCriterion[],
	now: AcceptanceCriterion[],
	links: CriterionLink[],
): (old: number) => number {
	const linked = links.flatMap((old, index) =>
		old === null ? [] : [{ old, index }],
	);
	const inOrder = longestIncreasing(linked.map(({ old }) => old));
	const kept = linked.filter((_, i) => inOrder.has(i));

	return (removed) => {
		const under = criterionAncestors(was, removed)
			.map((old) => links.indexOf(old))
			.find((index) => index !== -1);
		const candidates =
			under === undefined
				? kept
				: linked.filter(
						({ index }) => index >= under && index < subtreeEnd(now, under),
					);
		return candidates
			.filter(({ old }) => old < removed)
			.reduce((a, b) => (b.old > a.old ? b : a), { old: -1, index: -1 }).index;
	};
}
