import { criterionAncestors } from "../../AcceptanceCriteriaOutline/criterionAncestors";
import type { AcceptanceCriterion } from "../../splitAcceptanceCriteria";
import type { CriterionLink } from "../CriterionLink";

/** Deleting a criterion lifts the ones under it, so putting it back lowers
 * those still following it. */
export function lowerChildren(
	was: AcceptanceCriterion[],
	items: AcceptanceCriterion[],
	links: CriterionLink[],
	at: number,
): AcceptanceCriterion[] {
	const next = [...items];
	for (let i = at + 1; i < items.length; i += 1) {
		const link = links[i];
		const above = link === null ? [] : criterionAncestors(was, link);
		const levels = above.indexOf(links[at] as number);
		if (levels === -1) break;
		const between = above.slice(0, levels).filter((old) => links.includes(old));
		if (items[i].depth === items[at].depth + between.length)
			next[i] = { ...items[i], depth: items[i].depth + 1 };
	}
	return next;
}
