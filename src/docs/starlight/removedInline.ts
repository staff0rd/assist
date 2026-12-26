import { escapeHtml } from "./escapeHtml";
import type { ProseToken } from "./proseTokens";
import { diffHtml } from "./renderDiffBlock";
import { toInsertable } from "./toInsertable";
import type { MdastNode } from "./toDiffBlocks";

function asHtml(node: MdastNode): MdastNode {
	const text = escapeHtml(node.value ?? "");
	if (node.type === "text") return diffHtml(text);
	if (node.type === "inlineCode") return diffHtml(`<code>${text}</code>`);
	return toInsertable(node, new Set());
}

/** Removed words as raw HTML, which a heading leaves out of its anchor and its
 * entry in the table of contents. */
export function removedInline({ content }: ProseToken): MdastNode[] {
	return typeof content === "string"
		? [diffHtml(escapeHtml(content))]
		: content.map(asHtml);
}
