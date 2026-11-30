import type { RefineStoryDraft } from "./RefineStoryDraft";

export function criterionTexts(story: Pick<RefineStoryDraft, "criteria">) {
	return story.criteria
		.map((criterion) => criterion.text.trim())
		.filter((text) => text !== "");
}
