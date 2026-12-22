import type { RefMap } from "./createRefMap";
import type { TreeWalk as Walk } from "./pushTreeLine";
import type { PageRead } from "./types";
import { walkNode } from "./walkNode";

export function buildElementTree(
	root: Element,
	refs: RefMap,
	{ interactive = false }: { interactive?: boolean } = {},
): PageRead {
	const walk: Walk = {
		refs,
		interactive,
		lines: [],
		dropped: 0,
		frames: [],
	};
	walkNode(walk, root, 0, false);
	const { lines, dropped, frames } = walk;
	return { lines, dropped, frames };
}
