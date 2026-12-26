import { htmlSpan } from "./htmlSpan";
import { textTokens } from "./textTokens";
import type { MdastNode } from "./toDiffBlocks";
import { unitToken } from "./unitToken";

export type ProseToken = {
	key: string;
	blank: boolean;
	/** The formatting around the token, outermost first. */
	path: MdastNode[];
	/** A word, or the nodes of something compared as one unit. */
	content: string | MdastNode[];
};

const FORMATS = new Set([
	"emphasis",
	"strong",
	"delete",
	"link",
	"linkReference",
	"htmlElement",
]);

/** The words of a paragraph or heading, with code, images, directives and
 * inline HTML each kept whole. */
export function proseTokens(
	nodes: MdastNode[],
	source: string,
	path: MdastNode[] = [],
): ProseToken[] {
	const tokens: ProseToken[] = [];
	for (let i = 0; i < nodes.length; i++) {
		const node = nodes[i];
		if (node.type === "text") {
			tokens.push(...textTokens(node, path));
			continue;
		}
		if (FORMATS.has(node.type) && node.children?.length) {
			tokens.push(...proseTokens(node.children, source, [...path, node]));
			continue;
		}
		const span = node.type === "html" ? htmlSpan(nodes, i) : 1;
		tokens.push(unitToken(nodes.slice(i, i + span), source, path));
		i += span - 1;
	}
	return tokens;
}
