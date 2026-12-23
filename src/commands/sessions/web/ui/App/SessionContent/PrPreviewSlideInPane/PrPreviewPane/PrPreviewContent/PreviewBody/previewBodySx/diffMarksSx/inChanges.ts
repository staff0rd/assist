export function inChanges(selector: string): string {
	return selector
		.split(",")
		.map((s) => `&& [data-diff-view="changes"] ${s.trim()}`)
		.join(", ");
}
