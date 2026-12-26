import { splitWords } from "../../shared/wordDiff/splitWords";
import { formatKey } from "./formatKey";
import type { ProseToken } from "./proseTokens";
import type { MdastNode } from "./toDiffBlocks";

export function textTokens(node: MdastNode, path: MdastNode[]): ProseToken[] {
	const format = path.map(formatKey).join(">");
	return splitWords(node.value ?? "").map(({ word, blank }) => ({
		key: blank ? " " : `${format}|${word}`,
		blank,
		path,
		content: word,
	}));
}
