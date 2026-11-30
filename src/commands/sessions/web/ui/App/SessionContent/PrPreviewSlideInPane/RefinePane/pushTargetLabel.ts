import type { RefineStoryDraft } from "./RefineStoryDraft";

export function pushTargetLabel(story: RefineStoryDraft): string {
	return story.number > 0
		? `${story.repo}#${story.number}`
		: `new story in ${story.repo}`;
}
