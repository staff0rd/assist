import type { RefineStoryDraft } from "./RefineStoryDraft";

export function storyLabel(story: RefineStoryDraft): string {
	const title = story.title.trim() || "Untitled";
	return story.number > 0 ? `#${story.number} ${title}` : `New: ${title}`;
}
