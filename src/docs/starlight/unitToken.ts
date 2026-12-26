import { formatKey } from "./formatKey";
import type { ProseToken } from "./proseTokens";
import { sourceOf } from "./sourceOf";
import type { MdastNode } from "./toDiffBlocks";

/** One token for nodes that are only ever changed as a whole. */
export function unitToken(
	content: MdastNode[],
	source: string,
	path: MdastNode[],
): ProseToken {
	const format = path.map(formatKey).join(">");
	const text = content.map((node) => sourceOf(node, source)).join("");
	return {
		key: `${format}|${content[0].type}|${text}`,
		blank: false,
		path,
		content,
	};
}
