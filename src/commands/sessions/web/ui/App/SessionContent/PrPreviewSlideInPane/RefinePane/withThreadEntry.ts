import type { RefineStoryDraft } from "./RefineStoryDraft";
import type { RefineThreadEntry } from "./RefineThreadEntry";

export function withThreadEntry(
	story: RefineStoryDraft,
	index: number,
	entry: RefineThreadEntry,
): RefineStoryDraft {
	const key = String(index);
	return {
		...story,
		threads: {
			...story.threads,
			[key]: [...(story.threads[key] ?? []), entry],
		},
	};
}
