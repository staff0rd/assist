import { collapseText } from "./collapseText";
import type { RefMap } from "./createRefMap";

export const MAX_TREE_LINES = 2000;
const MAX_TEXT_LENGTH = 200;

export type TreeWalk = {
	refs: RefMap;
	interactive: boolean;
	lines: string[];
	truncated: boolean;
};

export function pushTreeLine(
	walk: TreeWalk,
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
