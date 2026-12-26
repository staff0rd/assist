import type { MarkdownBlock } from "./childBlocks";
import { markBlock } from "./markBlock";
import { insertDeleted } from "./markReworded/insertDeleted";
import { type InlineToken, inlineTokens } from "./markReworded/inlineTokens";
import { wordHunks } from "../../../../../shared/wordDiff/wordHunks";
import { wrapInserted } from "./markReworded/wrapInserted";

function blockTokens({ nodes }: MarkdownBlock): InlineToken[] {
	const [first] = nodes;
	const isElement =
		first instanceof Element && /^(?:P|H[1-6]|SUMMARY)$/.test(first.tagName);
	return inlineTokens(isElement ? first.childNodes : nodes);
}

/** Marks the words of `now` that differ from `was`, if any do. */
export function markReworded(was: MarkdownBlock, now: MarkdownBlock): void {
	const oldTokens = blockTokens(was);
	const newTokens = blockTokens(now);
	const hunks = wordHunks(oldTokens, newTokens);
	if (hunks.length === 0) return;
	markBlock(now, "reworded");
	// why: right to left, as splitting a text node only keeps the offsets before the split
	for (const hunk of hunks.reverse()) {
		const inserted = wrapInserted(newTokens.slice(hunk.newStart, hunk.newEnd));
		insertDeleted(
			oldTokens.slice(hunk.oldStart, hunk.oldEnd),
			newTokens,
			hunk.newStart,
			inserted,
		);
	}
}
