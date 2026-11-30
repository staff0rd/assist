import type { RefineEventStory } from "./refineEventRequestSchema";

export function refineStoryRef(story: RefineEventStory): string {
	if (story.number > 0) return `${story.repo}#${story.number}`;
	const title = story.title?.trim();
	return title ? `new story "${title}"` : "a new untitled story";
}
