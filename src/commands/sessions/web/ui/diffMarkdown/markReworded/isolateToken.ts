import type { InlineToken } from "./inlineTokens";

/** Splits a text node so the given span is a node of its own. */
export function isolateToken({
	node,
	start,
	end,
}: Pick<InlineToken, "node" | "start" | "end">): Text | HTMLElement {
	if (!(node instanceof Text)) return node;
	if (end < node.length) node.splitText(end);
	return start > 0 ? node.splitText(start) : node;
}
