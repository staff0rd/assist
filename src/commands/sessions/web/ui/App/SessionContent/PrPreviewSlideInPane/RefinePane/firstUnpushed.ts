import type { RefineStoryDraft } from "./RefineStoryDraft";
import { hasUnpushedChanges } from "./hasUnpushedChanges";

export function firstUnpushed(stories: RefineStoryDraft[]): number {
	const index = stories.findIndex(hasUnpushedChanges);
	return Math.max(0, index);
}
