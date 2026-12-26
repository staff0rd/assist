import { closingToken } from "./closingToken";
import { inlineTags } from "./inlineTags";
import { htmlTextNodes } from "./htmlTextNodes";
import type { htmlTokens } from "./htmlTokens";
import type { MdastNode } from "./toDiffBlocks";

type InlineRead = { nodes: MdastNode[]; end: number };

/** Reads the text or inline element at a token as nodes that `proseTokens` can
 * compare, or nothing when it is or holds a block. An element keeps its opening
 * tag as its identifier and its closing tag as its label. */
export function inlineHtmlNodes(
	tokens: ReturnType<typeof htmlTokens>,
	start: number,
): InlineRead | undefined {
	const { kind, name, text } = tokens[start];
	if (kind === "text") return { nodes: htmlTextNodes(text), end: start };
	const end = inlineTags.all.has(name) ? closingToken(tokens, start) : -1;
	if (end === -1) return undefined;
	if (inlineTags.units.has(name) || end - start < 2) {
		const value = tokens
			.slice(start, end + 1)
			.map((token) => token.text)
			.join("");
		return { nodes: [{ type: "html", value }], end };
	}
	const children: MdastNode[] = [];
	for (let i = start + 1; i < end; i++) {
		const inner = inlineHtmlNodes(tokens, i);
		if (!inner) return undefined;
		children.push(...inner.nodes);
		i = inner.end;
	}
	return {
		nodes: [
			{
				type: "htmlElement",
				identifier: text,
				label: tokens[end].text,
				children,
			},
		],
		end,
	};
}
