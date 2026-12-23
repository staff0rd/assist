import { blockSimilarity } from "./alignBlocks/blockSimilarity";
import { changeHunks } from "./changeHunks";
import type { MarkdownBlock } from "./childBlocks";

type BlockPair = {
	was?: MarkdownBlock | undefined;
	now?: MarkdownBlock | undefined;
};

/** Pairs reworded blocks in order, keeping the most similar text together and
 * listing removed blocks ahead of the ones added in their place. */
function pairSimilar(was: MarkdownBlock[], now: MarkdownBlock[]): BlockPair[] {
	const score = blockSimilarity(was, now);
	const best = Array.from({ length: was.length + 1 }, () =>
		Array.from({ length: now.length + 1 }, () => 0),
	);
	for (let i = was.length - 1; i >= 0; i--)
		for (let j = now.length - 1; j >= 0; j--)
			best[i][j] = Math.max(
				best[i + 1][j],
				best[i][j + 1],
				best[i + 1][j + 1] + score(i, j),
			);
	const pairs: BlockPair[] = [];
	let i = 0;
	let j = 0;
	while (i < was.length || j < now.length) {
		if (i < was.length && best[i][j] === best[i + 1][j])
			pairs.push({ was: was[i++] });
		else if (j < now.length && best[i][j] === best[i][j + 1])
			pairs.push({ now: now[j++] });
		else pairs.push({ was: was[i++], now: now[j++] });
	}
	return pairs;
}

export function alignBlocks(
	was: MarkdownBlock[],
	now: MarkdownBlock[],
): BlockPair[] {
	return changeHunks(
		was.map((block) => block.key),
		now.map((block) => block.key),
	).flatMap((hunk) => {
		const before = was.slice(hunk.oldStart, hunk.oldEnd);
		const after = now.slice(hunk.newStart, hunk.newEnd);
		return hunk.changed
			? pairSimilar(before, after)
			: after.map((block, i) => ({ was: before[i], now: block }));
	});
}
