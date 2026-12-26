import { childBlocks, type MarkdownBlock } from "../childBlocks";
import { rewordedScore } from "../../../../../../shared/wordDiff/rewordedScore";

const ALWAYS_PAIRED = new Set(["UL", "OL", "SUMMARY"]);

const textOf = (block: MarkdownBlock | undefined) =>
	(block?.nodes ?? []).map((node) => node.textContent ?? "").join("");

/** The block's text, and a container's opening text on its own so an item is
 * still recognised when only its nested items change. */
function textsOf(block: MarkdownBlock) {
	const all = textOf(block);
	const opening =
		block.shape === "container" ? textOf(childBlocks(block.nodes[0])[0]) : all;
	return { ...block, all, opening };
}

export function blockSimilarity(was: MarkdownBlock[], now: MarkdownBlock[]) {
	const before = was.map(textsOf);
	const after = now.map(textsOf);
	return (i: number, j: number): number => {
		const a = before[i];
		const b = after[j];
		if (a.kind !== b.kind || a.shape === "whole") return 0;
		return rewordedScore(a, b) || (ALWAYS_PAIRED.has(a.kind) ? 0.01 : 0);
	};
}
