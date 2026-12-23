import { useMemo, useState } from "react";
import type { CriteriaEdit } from "../../../../../AcceptanceCriteriaOutline/CriteriaEdit";
import { placeAncestors } from "../../../../../AcceptanceCriteriaOutline/placeAncestors";
import { useCriterionCollapse } from "../../../../../AcceptanceCriteriaOutline/useCriteriaOutline/useCriterionCollapse";
import { diffCriteria } from "../../../../../diffCriteria";
import { followEdit } from "../../../../../diffCriteria/followEdit";
import { linkCriteria } from "../../../../../diffCriteria/linkCriteria";
import { previousCriteria } from "../../../../../diffCriteria/previousCriteria";
import { restoreCriterion } from "../../../../../diffCriteria/restoreCriterion";
import type { AcceptanceCriterion } from "../../../../../splitAcceptanceCriteria";

const NONE: AcceptanceCriterion[] = [];

/** What changed in the criteria. Each one stays linked to the old one it came
 * from while it is edited, however far its wording drifts. */
export function useCriteriaDiff(
	previousBody: string | undefined,
	items: AcceptanceCriterion[] | undefined,
) {
	const now = items ?? NONE;
	const was = useMemo(
		() => (previousBody === undefined ? NONE : previousCriteria(previousBody)),
		[previousBody],
	);
	const collapse = useCriterionCollapse();
	const [tracked, setTracked] = useState(() => linkCriteria(was, now));
	let links = tracked;
	if (links.length !== now.length) {
		links = linkCriteria(was, now);
		setTracked(links);
	}
	const diff = useMemo(() => diffCriteria(was, now, links), [was, now, links]);
	if (previousBody === undefined || !items) return undefined;

	return {
		...diff,
		collapse,
		onEdit: (edit: CriteriaEdit) => setTracked(followEdit(links, edit)),
		restore: (old: number) => restoreCriterion(was, now, links, old),
		/** Expands whatever hides the change at this position. */
		expandTo: (order: number) => {
			const [index] =
				[...diff.changes].find(([, change]) => change.order === order) ?? [];
			const place =
				index === undefined
					? diff.removed.find((removed) => removed.order === order)
					: { at: index, depth: now[index].depth };
			if (place) collapse.expandRows(placeAncestors(now, place));
		},
	};
}
