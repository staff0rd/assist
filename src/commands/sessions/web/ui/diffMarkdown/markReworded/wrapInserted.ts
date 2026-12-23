import type { InlineToken } from "./inlineTokens";
import { isolateToken } from "./isolateToken";

type Span = Pick<InlineToken, "node" | "start" | "end">;

function nodeSpans(tokens: InlineToken[]): Span[] {
	const spans: Span[] = [];
	for (const { node, start, end } of tokens) {
		const last = spans.at(-1);
		if (last?.node === node) last.end = end;
		else spans.push({ node, start, end });
	}
	return spans;
}

/** Wraps the tokens in `<ins>`, returning the first one. */
export function wrapInserted(tokens: InlineToken[]): HTMLElement | undefined {
	if (tokens.every((token) => token.blank)) return undefined;
	let following: HTMLElement | undefined;
	for (const span of nodeSpans(tokens).reverse()) {
		const target = isolateToken(span);
		const ins = target.ownerDocument.createElement("ins");
		ins.dataset.changeWord = "";
		target.replaceWith(ins);
		ins.append(target);
		if (following && ins.nextSibling === following) {
			ins.append(...following.childNodes);
			following.remove();
		}
		following = ins;
	}
	return following;
}
