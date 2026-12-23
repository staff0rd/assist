import { criterionNumbers } from "./AcceptanceCriteriaOutline/criterionNumbers";
import { criterionKey } from "./diffCriteria/criterionKey";
import type { CriteriaDiff } from "./diffCriteria/CriteriaDiff";
import type { CriterionLink } from "./diffCriteria/CriterionLink";
import { movedCriteria } from "./diffCriteria/movedCriteria";
import { removedPlaces } from "./diffCriteria/removedPlaces";
import type { AcceptanceCriterion } from "./splitAcceptanceCriteria";

export function diffCriteria(
	was: AcceptanceCriterion[],
	now: AcceptanceCriterion[],
	links: CriterionLink[],
): CriteriaDiff {
	const oldNumbers = criterionNumbers(was.map((item) => item.depth));
	const moved = movedCriteria(was, now, links);
	const places = [...removedPlaces(was, now, links)];
	const diff: CriteriaDiff = { changes: new Map(), removed: [], count: 0 };

	for (let index = 0; index <= now.length; index += 1) {
		for (const [old, { at, depth }] of places) {
			if (at !== index) continue;
			diff.removed.push({
				old,
				at,
				depth,
				text: was[old].text,
				number: oldNumbers[old],
				order: diff.count++,
			});
		}
		const old = links[index];
		if (old === undefined) continue;
		if (old === null) {
			diff.changes.set(index, { kind: "added", order: diff.count++ });
			continue;
		}
		const reworded =
			criterionKey(was[old].text) !== criterionKey(now[index].text);
		if (!reworded && !moved.has(index)) continue;
		diff.changes.set(index, {
			kind: "changed",
			order: diff.count++,
			...(reworded && { was: was[old].text }),
			...(moved.has(index) && { from: oldNumbers[old] }),
		});
	}
	return diff;
}
