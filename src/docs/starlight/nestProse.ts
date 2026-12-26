import type { MdastNode } from "./toDiffBlocks";

export type ProseLayer = {
	key: string;
	wrap: (children: MdastNode[]) => MdastNode;
};

export type ProsePiece = {
	layers: ProseLayer[];
	content: string | MdastNode[];
};

function pushContent(nodes: MdastNode[], content: string | MdastNode[]): void {
	const last = nodes.at(-1);
	if (typeof content !== "string") nodes.push(...content);
	else if (last?.type === "text") last.value += content;
	else nodes.push({ type: "text", value: content });
}

/** Rebuilds nodes from pieces of text, keeping neighbours that share a layer
 * under one element. */
export function nestProse(pieces: ProsePiece[], depth = 0): MdastNode[] {
	const nodes: MdastNode[] = [];
	let start = 0;
	while (start < pieces.length) {
		const { layers, content } = pieces[start];
		const layer = layers[depth];
		let end = start + 1;
		if (layer) {
			while (pieces[end]?.layers[depth]?.key === layer.key) end += 1;
			nodes.push(layer.wrap(nestProse(pieces.slice(start, end), depth + 1)));
		} else pushContent(nodes, content);
		start = end;
	}
	return nodes;
}
