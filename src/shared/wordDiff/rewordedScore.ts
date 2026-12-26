import { REWORDED, wordOverlap } from "./wordOverlap";

export type BlockText = { all: string; opening: string };

/** How alike two blocks read, or 0 when one replaced the other rather than
 * rewording it. */
export function rewordedScore(was: BlockText, now: BlockText): number {
	const overlap = Math.max(
		wordOverlap(was.all, now.all),
		wordOverlap(was.opening, now.opening),
	);
	return overlap >= REWORDED ? overlap : 0;
}
