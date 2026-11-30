import { Alert, Box, Stack, Typography } from "@mui/material";
import type { HighLevelDiffComments } from "../HighLevelDiffComments";
import { pushReviewText } from "./pushReviewText";
import { RefineBodyDiff } from "./RefineBodyDiff";
import { RefinePushActions } from "./RefinePushActions";
import type { RefinePushReview } from "./RefinePushReview";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { pushTargetLabel } from "./pushTargetLabel";
import { RefineTitleChange } from "./RefineTitleChange";

export function RefinePushView({
	review,
	story,
	pushing,
	error,
	comments,
	onApprove,
	onCancel,
}: {
	review: RefinePushReview;
	story: RefineStoryDraft;
	pushing: boolean;
	error: string | null;
	comments: HighLevelDiffComments;
	onApprove: () => void;
	onCancel: () => void;
}) {
	const target = pushTargetLabel(story);
	const text = pushReviewText(review, target, story.number === 0);
	return (
		<Stack
			component="section"
			spacing={1.5}
			sx={{ p: 2 }}
			aria-label={text.heading}
		>
			<Box>
				<Typography variant="h6">{text.heading}</Typography>
				<Typography variant="body2" sx={{ color: "text.secondary" }}>
					{text.explanation}
				</Typography>
			</Box>
			<RefineTitleChange review={review} />
			<RefineBodyDiff
				path={`${story.repo}#${story.number || "new"}`}
				diff={review.diff}
				comments={comments}
			/>
			{error && <Alert severity="error">{error}</Alert>}
			<RefinePushActions
				approve={text.approve}
				pushing={pushing}
				onApprove={onApprove}
				onCancel={onCancel}
			/>
		</Stack>
	);
}
