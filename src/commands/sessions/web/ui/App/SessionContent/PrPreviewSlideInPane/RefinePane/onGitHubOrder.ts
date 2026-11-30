import type { RefineStoryDraft } from "./RefineStoryDraft";

export function onGitHubOrder(stories: RefineStoryDraft[]): string[] {
	return stories
		.filter((story) => story.number > 0 && story.removal !== "closed")
		.map((story) => story.id);
}
