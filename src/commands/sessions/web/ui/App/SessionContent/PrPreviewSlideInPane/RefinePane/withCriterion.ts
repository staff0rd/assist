import type { RefineVerdict } from "../../../../../../../github/issue/refine/RefinePreview";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { withVerdict } from "./withVerdict";

export function withCriterion(
	story: RefineStoryDraft,
	text: string,
	verdict: RefineVerdict | null = null,
): RefineStoryDraft {
	const criteria = [
		...story.criteria.filter((c) => c.text.trim()),
		{ text, depth: 0 },
	];
	return withVerdict({ ...story, criteria }, text.trim(), verdict);
}
