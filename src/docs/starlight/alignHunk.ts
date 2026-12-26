import { pairSimilar } from "../../shared/wordDiff/pairSimilar";
import type { DiffBlock, RemovedBlocks } from "./diffBlocks";
import { pairScore } from "./pairScore";
import type { Hunk } from "./splitHunks";

type AlignedHunk<T> = {
	pairs: { was?: DiffBlock<T> | undefined; now: DiffBlock<T> }[];
	removed: RemovedBlocks<T>[];
};

/** Finds the old version of each new block, and the place each block without
 * a new version was removed from. */
export function alignHunk<T>(
	{ oldBlocks, newBlocks, previous }: Hunk<DiffBlock<T>>,
	parent: T | undefined,
): AlignedHunk<T> {
	const aligned: AlignedHunk<T> = { pairs: [], removed: [] };
	let nodes: T[] = [];
	for (const { was, now } of pairSimilar(oldBlocks, newBlocks, (i, j) =>
		pairScore(oldBlocks[i], newBlocks[j]),
	)) {
		if (now) {
			if (nodes.length > 0) aligned.removed.push({ nodes, before: now.node });
			nodes = [];
			aligned.pairs.push({ was, now });
		} else if (was) nodes.push(was.node);
	}
	const last = newBlocks.at(-1) ?? previous;
	if (nodes.length > 0)
		aligned.removed.push(
			last ? { nodes, after: last.node } : { nodes, parent },
		);
	return aligned;
}
