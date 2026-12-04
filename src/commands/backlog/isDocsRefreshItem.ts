export function isDocsRefreshItem(item: {
	links?: readonly { type: string }[];
}): boolean {
	return item.links?.some((l) => l.type === "docs-refresh") ?? false;
}
