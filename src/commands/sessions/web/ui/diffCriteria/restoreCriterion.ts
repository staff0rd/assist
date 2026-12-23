import type { CriteriaEdit } from "../AcceptanceCriteriaOutline/CriteriaEdit";
import { criterionAncestors } from "../AcceptanceCriteriaOutline/criterionAncestors";
import { rowOrigins } from "../AcceptanceCriteriaOutline/rowOrigins";
import { normaliseDepths } from "../normaliseDepths";
import type { AcceptanceCriterion } from "../splitAcceptanceCriteria";
import type { CriterionLink } from "./CriterionLink";
import { removedPlaces } from "./removedPlaces";
import { lowerChildren } from "./restoreCriterion/lowerChildren";

type Outline = {
	items: AcceptanceCriterion[];
	links: CriterionLink[];
	origins: (number | null)[];
};

const insertAt = <T>(list: T[], at: number, value: T): T[] => [
	...list.slice(0, at),
	value,
	...list.slice(at),
];

/** Puts a removed criterion back in its old place, along with any removed
 * criteria it was under, as it can only keep its level beneath them. */
export function restoreCriterion(
	was: AcceptanceCriterion[],
	now: AcceptanceCriterion[],
	links: CriterionLink[],
	old: number,
): CriteriaEdit {
	// why: deleting every criterion leaves a blank one behind
	const onlyBlank = now.length === 1 && now[0].text === "" && links[0] === null;
	let next: Outline = onlyBlank
		? { items: [], links: [], origins: [] }
		: { items: now, links, origins: rowOrigins(now.length) };
	for (const target of [old, ...criterionAncestors(was, old)].reverse()) {
		if (next.links.includes(target)) continue;
		const place = removedPlaces(was, next.items, next.links).get(target);
		if (!place) continue;
		const { at, depth } = place;
		next = {
			items: insertAt(next.items, at, { text: was[target].text, depth }),
			links: insertAt(next.links, at, target),
			origins: insertAt(next.origins, at, null),
		};
		next.items = lowerChildren(was, next.items, next.links, at);
	}
	return {
		...next,
		items: normaliseDepths(next.items),
		index: next.links.indexOf(old),
	};
}
