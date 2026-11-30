import type { RefineStoryDraft } from "./RefineStoryDraft";
import { toRefineStory } from "./toRefineStory";

export function storySnapshot(story: RefineStoryDraft): string {
	return JSON.stringify(toRefineStory(story));
}
