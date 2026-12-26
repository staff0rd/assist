import type { MdastNode } from "./toDiffBlocks";

const ENTITY = /(&(?:#\w+|\w+);)/;

/** A run of HTML text, with each entity kept as a node of its own. */
export function htmlTextNodes(text: string): MdastNode[] {
	return text
		.split(ENTITY)
		.map((value, i) => ({ type: i % 2 ? "html" : "text", value }))
		.filter(({ value }) => value);
}
