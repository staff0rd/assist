import type { RefineStoryDraft } from "./RefineStoryDraft";
import { storySnapshot } from "./storySnapshot";

export function hasUnpushedChanges(story: RefineStoryDraft): boolean {
	return story.githubSnapshot !== storySnapshot(story);
}
