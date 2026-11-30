import { criterionTexts } from "./criterionTexts";
import type { RefineStoryDraft } from "./RefineStoryDraft";

export function storyCommentText(story: RefineStoryDraft): string {
	const { asA, iWant, soThat } = story.narrative;
	return [
		story.title,
		`As a ${asA}`,
		`I want ${iWant}`,
		`so that ${soThat}`,
		...criterionTexts(story).map((text, i) => `${i + 1}. ${text}`),
	].join("\n");
}
