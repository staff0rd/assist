import type { InlineToken } from "./inlineTokens";
import { sharedFormats } from "./sharedFormats";

/** Rebuilds removed tokens in a `<del>`, leaving out the formatting that the
 * place it goes into already gives them. */
export function deletedElement(
	tokens: InlineToken[],
	surrounding: HTMLElement[],
): HTMLElement {
	const del = document.createElement("del");
	del.dataset.changeWord = "";
	let open: { source: HTMLElement; copy: Node }[] = [];
	for (const { node, path, start, end } of tokens) {
		const formats = path.slice(sharedFormats(path, surrounding));
		const closing = open.findIndex(({ source }, i) => source !== formats[i]);
		if (closing !== -1) open = open.slice(0, closing);
		for (const source of formats.slice(open.length)) {
			const copy = source.cloneNode(false);
			(open.at(-1)?.copy ?? del).appendChild(copy);
			open.push({ source, copy });
		}
		(open.at(-1)?.copy ?? del).appendChild(
			node instanceof Text
				? document.createTextNode(node.data.slice(start, end))
				: node.cloneNode(true),
		);
	}
	return del;
}
