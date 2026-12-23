import { criterionAncestors } from "../AcceptanceCriteriaOutline/criterionAncestors";
import type { AcceptanceCriterion } from "../splitAcceptanceCriteria";
import type { CriterionLink } from "./CriterionLink";
import { criterionAnchors } from "./removedPlaces/criterionAnchors";

/** Shown ahead of the current criterion at `at`. */
type RemovedPlace = { at: number; depth: number };

/** Where each removed criterion used to be, among the current ones. */
export function removedPlaces(
	was: AcceptanceCriterion[],
	now: AcceptanceCriterion[],
	links: CriterionLink[],
): Map<number, RemovedPlace> {
	const anchorOf = criterionAnchors(was, now, links);
	const places = new Map<number, RemovedPlace>();

	was.forEach((_, old) => {
		if (links.includes(old)) return;
		const [parent] = criterionAncestors(was, old);
		const above = places.get(parent) ?? now[links.indexOf(parent)];
		const depth = above ? above.depth + 1 : 0;
		const isUnder = (link: CriterionLink) =>
			link !== null && criterionAncestors(was, link).includes(old);
		let at = Math.max(anchorOf(old) + 1, places.get(parent)?.at ?? 0);
		// why: criteria nested in the one before it since then would end up under it
		while (now[at]?.depth > depth && !isUnder(links[at])) at += 1;
		places.set(old, { at, depth });
	});
	return places;
}
