import type { RefineEventStory } from "../../../../../../../github/issue/refine/refineEventRequestSchema";
import type { RefineStoryDraft } from "./RefineStoryDraft";

export function eventStory(story: RefineStoryDraft): RefineEventStory {
	const { repo, number } = story;
	return number > 0
		? { repo, number }
		: { repo, number, title: story.title.trim() };
}
