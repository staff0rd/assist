import type { CriteriaEdit } from "../AcceptanceCriteriaOutline/CriteriaEdit";
import type { CriterionLink } from "./CriterionLink";

/** Carries the links across an outline edit. */
export function followEdit(
	links: CriterionLink[],
	{ items, origins, links: restored }: CriteriaEdit,
): CriterionLink[] {
	if (restored) return restored;
	const next = origins.map((origin) =>
		origin === null ? null : (links[origin] ?? null),
	);
	origins.forEach((origin, i) => {
		// why: Enter at the start of a criterion leaves a blank row and moves its text to the new one
		const pushedDown =
			origin === null && i > 0 && items[i].text && items[i - 1].text === "";
		if (pushedDown) [next[i - 1], next[i]] = [null, next[i - 1]];
	});
	return next;
}
