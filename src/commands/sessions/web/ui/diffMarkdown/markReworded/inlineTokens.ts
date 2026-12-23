export type InlineToken = {
	key: string;
	blank: boolean;
	/** The formatting around the token, outermost first. */
	path: HTMLElement[];
	node: Text | HTMLElement;
	start: number;
	end: number;
};

const WORDS = /\s+|[\p{L}\p{N}’'-]+|[^\s\p{L}\p{N}]/gu;
const ATOMIC = new Set(["CODE", "KBD", "IMG", "BR", "INPUT", "VIDEO"]);

export function formatKey(element: HTMLElement): string {
	return `${element.tagName}:${element.getAttribute("href") ?? ""}`;
}

function textTokens(node: Text, path: HTMLElement[]): InlineToken[] {
	const format = path.map(formatKey).join(">");
	return Array.from(node.data.matchAll(WORDS), ({ 0: word, index }) => {
		const blank = word.trim() === "";
		return {
			key: blank ? " " : `${format}|${word}`,
			blank,
			path,
			node,
			start: index,
			end: index + word.length,
		};
	});
}

export function inlineTokens(
	nodes: Iterable<Node>,
	path: HTMLElement[] = [],
): InlineToken[] {
	return Array.from(nodes).flatMap((node) => {
		if (node instanceof Text) return textTokens(node, path);
		if (!(node instanceof HTMLElement)) return [];
		if (!ATOMIC.has(node.tagName) && node.textContent)
			return inlineTokens(node.childNodes, [...path, node]);
		const format = path.map(formatKey).join(">");
		const key = `${format}|${node.outerHTML}`;
		return [{ key, blank: false, path, node, start: 0, end: 0 }];
	});
}
