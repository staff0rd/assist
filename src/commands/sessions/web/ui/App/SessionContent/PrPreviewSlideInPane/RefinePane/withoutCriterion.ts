import { rawCriterionIndex } from "./rawCriterionIndex";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { withVerdict } from "./withVerdict";

function shiftThreads(
	threads: RefineStoryDraft["threads"],
	removed: number,
): RefineStoryDraft["threads"] {
	const next: RefineStoryDraft["threads"] = {};
	for (const [key, entries] of Object.entries(threads)) {
		const at = Number(key);
		if (at !== removed) next[String(at > removed ? at - 1 : at)] = entries;
	}
	return next;
}

export function withoutCriterion(
	story: RefineStoryDraft,
	index: number,
): RefineStoryDraft {
	const at = rawCriterionIndex(story, index);
	const removed = at === undefined ? undefined : story.criteria[at];
	if (!removed) return story;
	const cleared = withVerdict(story, removed.text.trim(), null);
	return {
		...cleared,
		criteria: story.criteria.filter((_, i) => i !== at),
		threads: shiftThreads(story.threads, index),
	};
}
