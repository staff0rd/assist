import type { BlockText } from "../../shared/wordDiff/rewordedScore";
import { alignHunk } from "./alignHunk";
import { splitHunks } from "./splitHunks";

export type DiffBlock<T> = {
	key: string;
	node: T;
	/** Paired with an old block of the same container whatever its text. */
	container?: string;
	/** Paired with an old block of the same kind when its text was reworded. */
	rewordable?: string;
	text?: BlockText;
	children?: DiffBlock<T>[];
};

export type RemovedBlocks<T> = {
	nodes: T[];
	before?: T;
	after?: T;
	parent?: T;
};

export type BlockDiff<T> = {
	added: T[];
	removed: RemovedBlocks<T>[];
	reworded: { was: T; now: T }[];
};

function collectDiff<T>(
	oldBlocks: DiffBlock<T>[],
	newBlocks: DiffBlock<T>[],
	parent: T | undefined,
	diff: BlockDiff<T>,
): void {
	for (const hunk of splitHunks(oldBlocks, newBlocks)) {
		const { pairs, removed } = alignHunk(hunk, parent);
		diff.removed.push(...removed);
		for (const { was, now } of pairs) {
			if (!was) diff.added.push(now.node);
			else if (now.children)
				collectDiff(was.children ?? [], now.children, now.node, diff);
			else diff.reworded.push({ was: was.node, now: now.node });
		}
	}
}

export function diffBlocks<T>(
	oldBlocks: DiffBlock<T>[],
	newBlocks: DiffBlock<T>[],
): BlockDiff<T> {
	const diff: BlockDiff<T> = { added: [], removed: [], reworded: [] };
	collectDiff(oldBlocks, newBlocks, undefined, diff);
	return diff;
}
