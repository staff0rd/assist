import type { RefineFix } from "../../../../../../../github/issue/refine/refineFlagSchema";
import { rawCriterionIndex } from "./rawCriterionIndex";
import type { RefineStoryDraft } from "./RefineStoryDraft";

export function withFix(
	story: RefineStoryDraft,
	index: number,
	fix: RefineFix,
): RefineStoryDraft {
	const at = rawCriterionIndex(story, index);
	const old = at === undefined ? undefined : story.criteria[at];
	if (at === undefined || !old) return story;
	const criteria = [...story.criteria];
	criteria.splice(
		at,
		1,
		...fix.criteria.map((text) => ({ text, depth: old.depth })),
	);
	return {
		...story,
		criteria,
		fixes: [
			...story.fixes,
			{
				label: fix.label,
				original: old.text.trim(),
				texts: fix.criteria,
				at,
			},
		],
	};
}
