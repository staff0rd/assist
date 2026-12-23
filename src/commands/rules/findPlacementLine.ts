import { continuesAfter } from "./continuesAfter";
import { enclosingBlock } from "./enclosingBlock";

export function findPlacementLine(
	lines: string[],
	after: string,
): { ok: true; index: number } | { ok: false; error: string } {
	const matches = lines.flatMap((l, i) => (l.includes(after) ? [i] : []));
	if (matches.length === 0)
		return { ok: false, error: `no line contains "${after}"` };
	if (matches.length > 1)
		return {
			ok: false,
			error: `"${after}" matches ${matches.length} lines (${matches.map((i) => i + 1).join(", ")}); quote more of the one line the rule should follow`,
		};

	const [index] = matches;
	const block = enclosingBlock(lines, index);
	if (block)
		return {
			ok: false,
			error: `line ${index + 1} is inside ${block}; pick a line of the instructions`,
		};
	if (continuesAfter(lines, index))
		return {
			ok: false,
			error: `the paragraph or list item on line ${index + 1} continues below it, so a rule there would split it; pick its last line`,
		};
	return { ok: true, index };
}
