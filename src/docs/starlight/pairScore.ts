import {
	type BlockText,
	rewordedScore,
} from "../../shared/wordDiff/rewordedScore";
import type { DiffBlock } from "./diffBlocks";

const NO_TEXT: BlockText = { all: "", opening: "" };

/** How strongly an old and a new block belong together, 0 to keep them apart. */
export function pairScore<T>(was: DiffBlock<T>, now: DiffBlock<T>): number {
	if (was.container !== now.container || was.rewordable !== now.rewordable)
		return 0;
	if (!now.container && !now.rewordable) return 0;
	const score = rewordedScore(was.text ?? NO_TEXT, now.text ?? NO_TEXT);
	return score || (now.container ? 0.01 : 0);
}
