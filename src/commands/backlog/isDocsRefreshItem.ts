import type { BacklogItem } from "./types";

export function isDocsRefreshItem(item: BacklogItem): boolean {
	return item.links?.some((l) => l.type === "docs-refresh") ?? false;
}
