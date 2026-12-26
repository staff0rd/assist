import { changeHunks } from "../../../../../shared/wordDiff/changeHunks";
import {
	REWORDED,
	wordOverlap,
} from "../../../../../shared/wordDiff/wordOverlap";
import type { AcceptanceCriterion } from "../splitAcceptanceCriteria";
import { criterionKey } from "./criterionKey";
import type { CriterionLink } from "./CriterionLink";

/** Pairs each current criterion with the old one it came from: unchanged text
 * in order first, then unchanged text that moved, then the closest wording. */
export function linkCriteria(
	was: AcceptanceCriterion[],
	now: AcceptanceCriterion[],
): CriterionLink[] {
	const before = was.map((item) => criterionKey(item.text));
	const after = now.map((item) => criterionKey(item.text));
	const links: CriterionLink[] = now.map(() => null);
	const unlinked = new Set(was.keys());
	const link = (old: number, index: number) => {
		if (links[index] !== null || !unlinked.delete(old)) return;
		links[index] = old;
	};

	for (const hunk of changeHunks(before, after)) {
		if (hunk.changed) continue;
		for (let i = hunk.newStart; i < hunk.newEnd; i += 1)
			link(hunk.oldStart + i - hunk.newStart, i);
	}

	after.forEach((key, index) => {
		const old = [...unlinked].find((i) => before[i] === key);
		if (old !== undefined) link(old, index);
	});

	after
		.flatMap((key, index) =>
			links[index] === null
				? [...unlinked].map((old) => ({
						old,
						index,
						score: wordOverlap(before[old], key),
						apart: Math.abs(old - index),
					}))
				: [],
		)
		.filter(({ score }) => score >= REWORDED)
		.sort((a, b) => b.score - a.score || a.apart - b.apart)
		.forEach(({ old, index }) => link(old, index));

	return links;
}
