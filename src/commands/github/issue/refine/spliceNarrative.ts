import { type BodyLine, bodyLines } from "./bodyLines";
import { joinBodyLines } from "./joinBodyLines";
import { narrativeLine } from "./narrativeLine";
import type { RefineNarrative } from "./refineStoriesSchema";
import { rewriteNarrative } from "./rewriteNarrative";

const START = /^\s*[*_]*As an?\b/i;
const CONTINUATION = /^\s*[*_]*(I want|so that)\b/i;

function blockEnd(lines: BodyLine[], start: number): number {
	let end = start + 1;
	while (end < lines.length && CONTINUATION.test(lines[end].text)) end += 1;
	return end;
}

export function spliceNarrative(
	body: string,
	narrative: RefineNarrative | undefined,
	eol: string,
): string {
	if (!narrative) return body;
	const lines = bodyLines(body);
	const start = lines.findIndex((line) => START.test(line.text));
	if (start === -1)
		return body === ""
			? narrativeLine(narrative)
			: `${narrativeLine(narrative)}${eol}${eol}${body}`;
	const end = blockEnd(lines, start);
	const block = lines.slice(start, end);
	const last = block[block.length - 1];
	const text = joinBodyLines([
		...block.slice(0, -1),
		{ text: last.text, eol: "" },
	]);
	return joinBodyLines([
		...lines.slice(0, start),
		{ text: rewriteNarrative(text, narrative), eol: last.eol },
		...lines.slice(end),
	]);
}
