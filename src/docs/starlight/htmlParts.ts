import { closingToken } from "./closingToken";
import { htmlTokens } from "./htmlTokens";
import { inlineHtmlNodes } from "./inlineHtmlNodes";
import type { MdastNode } from "./toDiffBlocks";

type HtmlPart =
	| { kind: "markup"; html: string }
	| { kind: "text"; nodes: MdastNode[]; blank: boolean };

const WHOLE = new Set(["pre", "script", "style", "textarea"]);

const isBlank = ({ type, value }: MdastNode) =>
	type === "text" && !value?.trim();

/** Splits HTML into its block tags and the inline content between them. */
export function htmlParts(value: string): HtmlPart[] {
	const tokens = htmlTokens(value);
	const parts: HtmlPart[] = [];
	for (let i = 0; i < tokens.length; i++) {
		const inline = inlineHtmlNodes(tokens, i);
		if (inline) {
			const last = parts.at(-1);
			const blank = inline.nodes.every(isBlank);
			if (last?.kind === "text") {
				last.nodes.push(...inline.nodes);
				last.blank &&= blank;
			} else parts.push({ kind: "text", nodes: inline.nodes, blank });
			i = inline.end;
			continue;
		}
		const end = WHOLE.has(tokens[i].name)
			? Math.max(i, closingToken(tokens, i))
			: i;
		const whole = tokens.slice(i, end + 1).map(({ text }) => text);
		parts.push({ kind: "markup", html: whole.join("") });
		i = end;
	}
	return parts;
}
