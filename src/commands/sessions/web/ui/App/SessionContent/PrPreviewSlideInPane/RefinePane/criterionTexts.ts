import type { RefineStoryDraft } from "./RefineStoryDraft";

export function criterionTexts(story: Pick<RefineStoryDraft, "criteria">) {
	return story.criteria
		.filter((criterion) => criterion.depth === 0)
		.map((criterion) => criterion.text.trim())
		.filter((text) => text !== "");
}
