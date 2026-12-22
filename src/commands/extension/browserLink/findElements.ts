import { collapseText } from "./collapseText";
import type { RefMap } from "./createRefMap";
import { elementLine } from "./elementLine";
import { embeddedFrame } from "./embeddedFrame";
import { elementRole } from "./elementRole";
import type { PageRead } from "./types";
import { findIn, type Match } from "./findIn";

export const MAX_FIND_MATCHES = 50;

const MAX_TEXT_LENGTH = 100;

function matchLine(refs: RefMap, { element, text }: Match): string {
	const line = elementLine(refs, element, elementRole(element) ?? "");
	return text
		? `${line} text=${JSON.stringify(collapseText(text, MAX_TEXT_LENGTH))}`
		: line;
}

export function findElements(
	root: Element,
	refs: RefMap,
	query: string,
): PageRead {
	const page: PageRead = { lines: [], dropped: 0, frames: [] };
	const needle = query.trim().toLowerCase();
	if (!needle) return page;
	for (const match of findIn({ refs, needle }, root)) {
		const frame = embeddedFrame(refs, match.element, {
			listed: match.listed,
			line: page.lines.length,
			depth: 0,
			childDepth: 0,
		});
		if (frame) page.frames.push(frame);
		else if (!match.listed) continue;
		else if (page.lines.length < MAX_FIND_MATCHES)
			page.lines.push(matchLine(refs, match));
		else page.dropped++;
	}
	return page;
}
