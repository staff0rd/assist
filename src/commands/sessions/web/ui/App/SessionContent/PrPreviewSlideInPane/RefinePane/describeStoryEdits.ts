import { criterionTexts } from "./criterionTexts";
import type { RefineStoryDraft } from "./RefineStoryDraft";

type Editable = Pick<RefineStoryDraft, "title" | "narrative" | "criteria">;

function changed(label: string, from: string, to: string): string[] {
	if (from === to) return [];
	if (!from) return [`${label} added: "${to}"`];
	if (!to) return [`${label} removed: "${from}"`];
	return [`${label}: "${from}" → "${to}"`];
}

export function describeStoryEdits(
	before: Editable,
	after: Editable,
): string[] {
	const was = criterionTexts(before);
	const now = criterionTexts(after);
	const count = Math.max(was.length, now.length);
	return [
		...changed("title", before.title.trim(), after.title.trim()),
		...changed("As a", before.narrative.asA.trim(), after.narrative.asA.trim()),
		...changed(
			"I want",
			before.narrative.iWant.trim(),
			after.narrative.iWant.trim(),
		),
		...changed(
			"so that",
			before.narrative.soThat.trim(),
			after.narrative.soThat.trim(),
		),
		...Array.from({ length: count }, (_, i) =>
			changed(`criterion ${i + 1}`, was[i] ?? "", now[i] ?? ""),
		).flat(),
	];
}
