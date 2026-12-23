import { type ChangeHunk, changeHunks } from "../changeHunks";
import type { InlineToken } from "./inlineTokens";

/** The changed runs of words, joined where only a space separates them. */
export function wordHunks(
	was: InlineToken[],
	now: InlineToken[],
): ChangeHunk[] {
	const joined: ChangeHunk[] = [];
	for (const hunk of changeHunks(
		was.map((token) => token.key),
		now.map((token) => token.key),
	)) {
		if (!hunk.changed) continue;
		const last = joined.at(-1);
		const between = last && now.slice(last.newEnd, hunk.newStart);
		if (last && between?.every((token) => token.blank)) {
			last.oldEnd = hunk.oldEnd;
			last.newEnd = hunk.newEnd;
		} else joined.push({ ...hunk });
	}
	return joined.filter((hunk) =>
		[
			...was.slice(hunk.oldStart, hunk.oldEnd),
			...now.slice(hunk.newStart, hunk.newEnd),
		].some((token) => !token.blank),
	);
}
