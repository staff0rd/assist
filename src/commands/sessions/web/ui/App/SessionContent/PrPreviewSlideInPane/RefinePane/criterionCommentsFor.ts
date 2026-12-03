import type { HighLevelDiffComments } from "../HighLevelDiffComments";
import type { RefineCriterionComments } from "./RefineCriterionComments";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { refineCommentFrom } from "./refineCommentFrom";

export function criterionCommentsFor(
	story: RefineStoryDraft,
	comments: HighLevelDiffComments,
): RefineCriterionComments {
	return {
		onComment: ({ quote, number, note }) =>
			comments.onComment?.(
				refineCommentFrom(
					story,
					quote,
					`On acceptance criterion ${number}: ${note}`,
				),
			),
		unavailable: comments.unavailable,
	};
}
