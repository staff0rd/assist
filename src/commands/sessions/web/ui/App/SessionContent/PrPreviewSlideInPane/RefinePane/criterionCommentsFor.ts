import { criteriaReference } from "../../../criteriaReference";
import type { HighLevelDiffComments } from "../HighLevelDiffComments";
import type { RefineCriterionComments } from "./RefineCriterionComments";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { refineCommentFrom } from "./refineCommentFrom";

export function criterionCommentsFor(
	story: RefineStoryDraft,
	comments: HighLevelDiffComments,
): RefineCriterionComments {
	return {
		onComment: ({ quote, numbers, note }) =>
			comments.onComment?.(
				refineCommentFrom(
					story,
					quote,
					`On ${criteriaReference(numbers)}: ${note}`,
				),
			),
		unavailable: comments.unavailable,
	};
}
