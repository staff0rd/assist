import { changeHunks } from "../../../../../shared/wordDiff/changeHunks";
import { pairSimilar } from "../../../../../shared/wordDiff/pairSimilar";
import { blockSimilarity } from "./alignBlocks/blockSimilarity";
import type { MarkdownBlock } from "./childBlocks";

type BlockPair = {
	was?: MarkdownBlock | undefined;
	now?: MarkdownBlock | undefined;
};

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
			? pairSimilar(before, after, blockSimilarity(before, after))
			: after.map((block, i) => ({ was: before[i], now: block }));
	});
}
