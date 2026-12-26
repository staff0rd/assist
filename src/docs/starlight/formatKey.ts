import type { MdastNode } from "./toDiffBlocks";

export function formatKey({ type, url, identifier, title }: MdastNode): string {
	return [type, url ?? identifier ?? "", title ?? ""].join(":");
}
