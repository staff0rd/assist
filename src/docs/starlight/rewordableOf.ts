import type { MdastNode } from "./toDiffBlocks";

export function rewordableOf({
	type,
	depth,
	checked,
	children = [],
}: MdastNode): string | undefined {
	if (type === "paragraph") return type;
	if (type === "tableRow") return `${type}:${children.length}`;
	if (type === "heading") return `heading:${depth}`;
	return type === "listItem" ? `listItem:${checked ?? ""}` : undefined;
}
