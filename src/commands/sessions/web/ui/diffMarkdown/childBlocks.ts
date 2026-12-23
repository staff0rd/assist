export type MarkdownBlock = {
	kind: string;
	/** prose is compared word by word, a container by its children. */
	shape: "prose" | "container" | "whole";
	key: string;
	nodes: ChildNode[];
};

const PROSE = new Set(["P", "H1", "H2", "H3", "H4", "H5", "H6", "SUMMARY"]);
const CONTAINERS = new Set([
	"UL",
	"OL",
	"LI",
	"BLOCKQUOTE",
	"DETAILS",
	"DIV",
	"SECTION",
]);
const WHOLE = new Set(["PRE", "TABLE", "HR", "DL", "FIGURE"]);

function keyOf(nodes: ChildNode[]): string {
	const html = nodes
		.map((node) =>
			node instanceof Element ? node.outerHTML : (node.textContent ?? ""),
		)
		.join("");
	return html.includes("<pre") ? html : html.replace(/\s+/g, " ").trim();
}

function shapeOf(node: ChildNode): MarkdownBlock["shape"] | undefined {
	if (!(node instanceof Element)) return undefined;
	if (PROSE.has(node.tagName)) return "prose";
	if (CONTAINERS.has(node.tagName)) return "container";
	return WHOLE.has(node.tagName) ? "whole" : undefined;
}

function isVisible(node: ChildNode): boolean {
	if (node instanceof Element) return true;
	return node instanceof Text && node.data.trim() !== "";
}

export function childBlocks(parent: Node): MarkdownBlock[] {
	const blocks: MarkdownBlock[] = [];
	let run: ChildNode[] = [];
	const endRun = () => {
		if (run.some(isVisible))
			blocks.push({ kind: "P", shape: "prose", key: keyOf(run), nodes: run });
		run = [];
	};
	for (const node of parent.childNodes) {
		const shape = shapeOf(node);
		if (!shape) {
			run.push(node);
			continue;
		}
		endRun();
		const kind = (node as Element).tagName;
		blocks.push({ kind, shape, key: keyOf([node]), nodes: [node] });
	}
	endRun();
	return blocks;
}
