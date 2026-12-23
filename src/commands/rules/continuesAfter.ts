import { parseListItem } from "./parseListItem";

const SINGLE_LINE_BLOCK = /^\s*(?:#{1,6}\s|```|~~~)/;

/** Whether the paragraph or bullet on this line runs on below it, so an insertion after the line would split it. */
export function continuesAfter(lines: string[], index: number): boolean {
	const line = lines[index];
	const next = lines[index + 1] ?? "";
	const nextStartsBlock =
		next.trim() === "" || SINGLE_LINE_BLOCK.test(next) || parseListItem(next);
	if (!nextStartsBlock && !SINGLE_LINE_BLOCK.test(line)) return true;
	const item = parseListItem(line);
	if (!item || item.numbered) return false;
	const following = lines.slice(index + 1).find((l) => l.trim() !== "") ?? "";
	return following.search(/\S/) > item.indent.length;
}
