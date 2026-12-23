import { alignBlocks } from "./alignBlocks";
import { childBlocks, type MarkdownBlock } from "./childBlocks";
import { markBlock } from "./markBlock";
import { markReworded } from "./markReworded";
import { openCollapsed } from "./openCollapsed";

function diffPair(was: MarkdownBlock, now: MarkdownBlock): void {
	if (was.key === now.key) return;
	if (now.shape === "container")
		diffChildren(was.nodes[0] as Element, now.nodes[0] as Element);
	else markReworded(was, now);
}

/** Marks what changed under `now`, moving what was removed from `was` into it. */
export function diffChildren(was: ParentNode, now: ParentNode): void {
	const before = childBlocks(was);
	let removed: MarkdownBlock[] = [];
	const placeRemoved = (next: ChildNode | null) => {
		const at =
			next?.nodeName === "SUMMARY" && next.parentNode !== now
				? next.parentElement
				: next;
		for (const block of removed) {
			if (at) at.before(...block.nodes);
			else now.append(...block.nodes);
			markBlock(block, "removed");
		}
		removed = [];
	};
	for (const pair of alignBlocks(
		before,
		openCollapsed(before, childBlocks(now)),
	)) {
		if (!pair.now) {
			if (pair.was) removed.push(pair.was);
			continue;
		}
		placeRemoved(pair.now.nodes[0]);
		if (pair.was) diffPair(pair.was, pair.now);
		else markBlock(pair.now, "added");
	}
	placeRemoved(null);
}
