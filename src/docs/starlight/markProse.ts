import { wordHunks } from "../../shared/wordDiff/wordHunks";
import { markedPieces } from "./markedPieces";
import { nestProse, type ProsePiece } from "./nestProse";
import type { ProseToken } from "./proseTokens";
import { removedInline } from "./removedInline";
import type { MdastNode } from "./toDiffBlocks";
import { toPiece } from "./toPiece";
import { wordMark } from "./wordMark";

/** The new text with its added words marked and the removed ones put back, or
 * nothing when no word differs. */
export function markProse(
	was: ProseToken[],
	now: ProseToken[],
): MdastNode[] | undefined {
	const hunks = wordHunks(was, now);
	if (hunks.length === 0) return undefined;
	const pieces: ProsePiece[] = [];
	let done = 0;
	for (const [i, hunk] of hunks.entries()) {
		const removed = was.slice(hunk.oldStart, hunk.oldEnd);
		const added = now.slice(hunk.newStart, hunk.newEnd);
		const beside = [now[hunk.newStart - 1], now[hunk.newEnd]];
		pieces.push(...now.slice(done, hunk.newStart).map(toPiece));
		if (removed.some((token) => !token.blank))
			pieces.push(
				...markedPieces(
					removed.map((token) => ({ ...token, content: removedInline(token) })),
					beside,
					wordMark("removed", i),
				),
			);
		if (added.some((token) => !token.blank))
			pieces.push(...markedPieces(added, beside, wordMark("added", i)));
		else pieces.push(...added.map(toPiece));
		done = hunk.newEnd;
	}
	pieces.push(...now.slice(done).map(toPiece));
	return nestProse(pieces);
}
