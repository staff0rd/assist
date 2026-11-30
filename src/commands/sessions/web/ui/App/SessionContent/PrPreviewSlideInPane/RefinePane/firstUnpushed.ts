import type { RefineStoryDraft } from "./RefineStoryDraft";
import { refineStoryStatus } from "./refineStoryStatus";

export function firstUnpushed(stories: RefineStoryDraft[]): number {
	const index = stories.findIndex(
		(story) => refineStoryStatus(story) !== "pushed",
	);
	return Math.max(0, index);
}
