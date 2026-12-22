import { MAX_TREE_LINES } from "./pushTreeLine";
import type { PageRead } from "./types";

export function formatElementTree(
	{ lines, dropped }: Pick<PageRead, "lines" | "dropped">,
	interactive = false,
): string {
	if (lines.length === 0)
		return interactive ? "no interactive elements" : "empty page";
	return [
		...lines,
		...(dropped
			? [`… stopped at ${MAX_TREE_LINES} lines; use --interactive to narrow it`]
			: []),
	].join("\n");
}
