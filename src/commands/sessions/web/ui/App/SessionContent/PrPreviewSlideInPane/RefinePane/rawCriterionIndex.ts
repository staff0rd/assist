import type { RefineStoryDraft } from "./RefineStoryDraft";

export function rawCriterionIndex(
	story: Pick<RefineStoryDraft, "criteria">,
	index: number,
): number | undefined {
	return story.criteria
		.map((c, i) => (c.depth === 0 && c.text.trim() ? i : -1))
		.filter((i) => i >= 0)[index];
}
