import type { MarkdownParts } from "./MarkdownParts";
import { markdownRoot } from "./markdownRoot";

/** Both parts under one root, so text that ends up on the other side of the
 * divider is still compared with what it was. */
export function partsRoot({ content, trailing }: MarkdownParts): HTMLElement {
	const root = markdownRoot(content);
	if (trailing === undefined) return root;
	const divider = root.ownerDocument.createElement("hr");
	divider.dataset.partsDivider = "";
	root.append(divider, ...markdownRoot(trailing).childNodes);
	return root;
}
