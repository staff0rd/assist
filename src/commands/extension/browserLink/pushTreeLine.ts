import { collapseText } from "./collapseText";
import type { RefMap } from "./createRefMap";
import type { PageRead } from "./types";

export const MAX_TREE_LINES = 2000;
const MAX_TEXT_LENGTH = 200;

export type TreeWalk = PageRead & { refs: RefMap; interactive: boolean };

export function pushTreeLine(
	walk: Pick<PageRead, "lines" | "truncated">,
	depth: number,
	line: string,
): void {
	if (walk.lines.length >= MAX_TREE_LINES) {
		walk.truncated = true;
		return;
	}
	walk.lines.push(`${"  ".repeat(depth)}${line}`);
}

export function walkText(walk: TreeWalk, node: Node, depth: number): void {
	const text = collapseText(node.nodeValue ?? "", MAX_TEXT_LENGTH);
	if (text) pushTreeLine(walk, depth, `text ${JSON.stringify(text)}`);
}
