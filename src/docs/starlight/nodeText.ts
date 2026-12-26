type TextNode = { value?: string; children?: TextNode[] };

export function nodeText(node: TextNode): string {
	return node.value ?? (node.children ?? []).map(nodeText).join("");
}
