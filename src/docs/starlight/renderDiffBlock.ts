import { rowMark } from "./rowMark";
import type { MdastNode } from "./toDiffBlocks";

export const docsDiffClasses = {
	added: "assist-diff-added",
	removed: "assist-diff-removed",
	reworded: "assist-diff-reworded",
	newPage: "assist-diff-new-page",
};

const CLASSABLE = new Set([
	"paragraph",
	"heading",
	"blockquote",
	"list",
	"listItem",
	"table",
	"tableRow",
	"thematicBreak",
]);

export function isClassable(node: MdastNode): boolean {
	return CLASSABLE.has(node.type);
}

export function withClass(data: MdastNode["data"], className: string) {
	const hProperties = (data?.hProperties ?? {}) as Record<string, unknown>;
	const existing = hProperties.className;
	const classes = Array.isArray(existing)
		? existing
		: existing
			? [existing]
			: [];
	return {
		...data,
		hProperties: { ...hProperties, className: [...classes, className] },
	};
}

export function diffHtml(value: string): MdastNode & { value: string } {
	return { type: "html", value };
}

function withRowMark(row: MdastNode, className: string): MdastNode {
	const [first, ...rest] = row.children ?? [];
	if (!first) return row;
	const children = [rowMark(className), ...(first.children ?? [])];
	return { ...row, children: [{ ...first, children }, ...rest] };
}

export function renderDiffBlock(
	node: MdastNode,
	className: string,
	wrapped = !isClassable(node),
): MdastNode[] {
	if (node.type === "tableRow") return [withRowMark(node, className)];
	if (!wrapped) return [{ ...node, data: withClass(node.data, className) }];
	return [diffHtml(`<div class="${className}">`), node, diffHtml("</div>")];
}
