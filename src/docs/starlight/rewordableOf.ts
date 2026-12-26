import type { MdastNode } from "./toDiffBlocks";

export function rewordableOf({
	type,
	depth,
	checked,
}: MdastNode): string | undefined {
	if (type === "paragraph") return type;
	if (type === "heading") return `heading:${depth}`;
	return type === "listItem" ? `listItem:${checked ?? ""}` : undefined;
}
