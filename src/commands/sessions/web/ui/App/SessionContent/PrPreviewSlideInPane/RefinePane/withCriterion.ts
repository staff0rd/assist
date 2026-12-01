import type { RefineVerdict } from "../../../../../../../github/issue/refine/RefinePreview";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { nestedCriterionRows } from "./nestedCriterionRows";
import { withVerdict } from "./withVerdict";

export function withCriterion(
	story: RefineStoryDraft,
	text: string,
	verdict: RefineVerdict | null = null,
): RefineStoryDraft {
	const rows = nestedCriterionRows(text);
	const criteria = [...story.criteria.filter((c) => c.text.trim()), ...rows];
	return withVerdict({ ...story, criteria }, rows[0].text.trim(), verdict);
}
