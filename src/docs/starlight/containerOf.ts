import type { MdastNode } from "./toDiffBlocks";

export function containerOf({
	type,
	name,
	ordered,
}: MdastNode): string | undefined {
	if (type === "list") return `list:${ordered === true}`;
	if (type === "containerDirective") return `directive:${name}`;
	return type === "table" || type === "blockquote" ? type : undefined;
}
