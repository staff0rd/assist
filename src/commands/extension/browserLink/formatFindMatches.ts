import type { MergedPage } from "./appendPage";

export function formatFindMatches(
	{
		lines,
		dropped,
		notes = 0,
	}: Pick<MergedPage, "lines" | "dropped"> & {
		notes?: number;
	},
	query: string,
): string {
	if (!query.trim()) return "no elements match an empty query";
	return [
		...(lines.length === notes
			? [`no elements match ${JSON.stringify(query)}`]
			: []),
		...lines,
		...(dropped ? [`… ${dropped} more; narrow the query`] : []),
	].join("\n");
}
