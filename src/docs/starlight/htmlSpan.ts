import { scanTags } from "./scanTags";
import type { MdastNode } from "./toDiffBlocks";

/** How many nodes from `start` make up an inline HTML element, tags included. */
export function htmlSpan(nodes: MdastNode[], start: number): number {
	let depth = 0;
	for (let i = start; i < nodes.length; i++) {
		if (nodes[i].type !== "html") continue;
		for (const tag of scanTags(nodes[i].value ?? ""))
			depth += tag.close ? -1 : 1;
		if (depth <= 0) return i - start + 1;
	}
	return nodes.length - start;
}
