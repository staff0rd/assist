import { MAX_FIND_MATCHES } from "./findElements";
import { MAX_TREE_LINES } from "./pushTreeLine";
import type { EmbeddedFrame, PageRead } from "./types";

export type FrameRead = { page: PageRead } | { note: string };

export type MergedPage = {
	op: "read" | "find";
	lines: string[];
	dropped: number;
	notes: number;
};

type ReadFrame = (frame: EmbeddedFrame) => Promise<FrameRead>;

function isFull({ op, lines, notes }: MergedPage): boolean {
	return op === "find"
		? lines.length - notes >= MAX_FIND_MATCHES
		: lines.length >= MAX_TREE_LINES;
}

function appendLine(merged: MergedPage, depth: number, line: string): void {
	if (isFull(merged)) merged.dropped++;
	else merged.lines.push(`${"  ".repeat(depth)}${line}`);
}

function appendNote(
	merged: MergedPage,
	depth: number,
	{ iframe, listed }: EmbeddedFrame,
	note: string,
): void {
	const line = `${iframe} ${note}`;
	if (merged.op === "read" || (listed && !isFull(merged)))
		return appendLine(merged, depth, line);
	// why: matches may be hiding in this page, so find names it whatever the query and however many matches there are
	merged.lines.push(line);
	merged.notes++;
}

export async function appendPage(
	merged: MergedPage,
	page: PageRead,
	depth: number,
	read: ReadFrame,
): Promise<void> {
	const append = (from: number, to?: number) => {
		for (const line of page.lines.slice(from, to))
			appendLine(merged, depth, line);
	};
	let next = 0;
	for (const frame of page.frames) {
		append(next, frame.line);
		next = frame.line;
		if (merged.op === "read" && merged.dropped) return;
		const embedded = await read(frame);
		if ("note" in embedded) {
			appendNote(merged, depth + frame.depth, frame, embedded.note);
			continue;
		}
		if (frame.listed) appendLine(merged, depth + frame.depth, frame.iframe);
		await appendPage(merged, embedded.page, depth + frame.childDepth, read);
	}
	append(next);
	merged.dropped += page.dropped;
}
