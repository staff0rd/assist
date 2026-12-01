import { nestedCriterionRows } from "./nestedCriterionRows";
import type { SavedRefineDraft } from "./SavedRefineDraft";

function rekeyed<T>(
	record: Record<string, T>,
	renamed: Map<string, string>,
): Record<string, T> {
	return Object.fromEntries(
		Object.entries(record).map(([key, value]) => [
			renamed.get(key) ?? key,
			value,
		]),
	);
}

export function renestedDraft(saved: SavedRefineDraft): SavedRefineDraft {
	const renamed = new Map<string, string>();
	const criteria = saved.criteria.flatMap((row) => {
		if (row.depth !== 0 || !row.text.includes("\n")) return [row];
		const rows = nestedCriterionRows(row.text);
		const top = rows[0].text.trim();
		if (top !== row.text.trim()) renamed.set(row.text.trim(), top);
		return rows;
	});
	if (renamed.size === 0) return { ...saved, criteria };
	return {
		...saved,
		criteria,
		verdicts: rekeyed(saved.verdicts, renamed),
		threads: rekeyed(saved.threads, renamed),
		flags: rekeyed(saved.flags, renamed),
		fixes: saved.fixes.map((fix) => ({
			...fix,
			original: renamed.get(fix.original) ?? fix.original,
			texts: fix.texts.map((text) => renamed.get(text.trim()) ?? text),
		})),
	};
}
