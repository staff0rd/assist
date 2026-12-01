import { subtreeEnd } from "../../../../AcceptanceCriteriaOutline/subtreeEnd";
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
	if (at === undefined || !removed) return story;
	const cleared = withVerdict(story, removed.text.trim(), null);
	const end = subtreeEnd(story.criteria, at);
	return {
		...cleared,
		criteria: story.criteria.filter((_, i) => i < at || i >= end),
		threads: shiftThreads(story.threads, index),
	};
}
