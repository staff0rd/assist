import { blockSimilarity } from "./alignBlocks/blockSimilarity";
import { childBlocks, type MarkdownBlock } from "./childBlocks";

/** Lists the contents of a new collapsed section in its place when they were
 * there before, so collapsing text does not mark all of it as rewritten. */
export function openCollapsed(
	was: MarkdownBlock[],
	now: MarkdownBlock[],
): MarkdownBlock[] {
	const keys = new Set(was.map((block) => block.key));
	return now.flatMap((block) => {
		if (block.kind !== "DETAILS" || keys.has(block.key)) return [block];
		const inside = childBlocks(block.nodes[0]);
		const content = inside.filter(({ kind }) => kind !== "SUMMARY");
		const score = blockSimilarity(was, content);
		const wasLoose = content.some(
			({ key }, j) => keys.has(key) || was.some((_, i) => score(i, j) > 0.1),
		);
		return wasLoose ? inside : [block];
	});
}
