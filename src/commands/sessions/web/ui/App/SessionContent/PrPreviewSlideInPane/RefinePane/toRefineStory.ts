import type { RefineStory } from "../../../../../../../github/issue/refine/refineStoriesSchema";
import { criterionTexts } from "./criterionTexts";
import type { RefineStoryDraft } from "./RefineStoryDraft";

const trimmed = (value: string) => value.trim();

export function toRefineStory(story: RefineStoryDraft): RefineStory {
	return {
		number: story.number,
		repo: story.repo,
		title: trimmed(story.title),
		narrative: {
			asA: trimmed(story.narrative.asA),
			iWant: trimmed(story.narrative.iWant),
			soThat: trimmed(story.narrative.soThat),
		},
		criteria: criterionTexts(story),
	};
}
