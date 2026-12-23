import type { RemovedCriterion } from "../../diffCriteria/CriteriaDiff";
import type { AcceptanceCriterion } from "../../splitAcceptanceCriteria";
import { placeAncestors } from "../placeAncestors";
import { visibleCriteria } from "../visibleCriteria";

type OutlineEntry =
	| { index: number; removed?: undefined }
	| { removed: RemovedCriterion };

/** The rows to show, with removed criteria among them in their old places. */
export function outlineEntries(
	rows: AcceptanceCriterion[],
	collapsed: ReadonlySet<number>,
	removed: RemovedCriterion[],
): OutlineEntry[] {
	const visible = new Set(visibleCriteria(rows, collapsed));
	const entries: OutlineEntry[] = [];
	for (let index = 0; index <= rows.length; index += 1) {
		for (const criterion of removed) {
			if (criterion.at !== index) continue;
			const above = placeAncestors(rows, criterion);
			if (!above.some((i) => collapsed.has(i)))
				entries.push({ removed: criterion });
		}
		if (visible.has(index)) entries.push({ index });
	}
	return entries;
}
