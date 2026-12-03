import { Stack } from "@mui/material";
import type { ComponentProps } from "react";
import { QuestionCommentLayer } from "../../../QuestionCommentLayer";
import type { HighLevelDiffComments } from "../HighLevelDiffComments";
import { refineCommentFrom } from "./refineCommentFrom";
import { criterionCommentsFor } from "./criterionCommentsFor";
import { RefineStoryBody } from "./RefineStoryBody";

export function RefineStoryContent({
	comments,
	...body
}: ComponentProps<typeof RefineStoryBody> & {
	comments: HighLevelDiffComments;
}) {
	const { story } = body;
	return (
		<QuestionCommentLayer
			path={`${story.repo}#${story.number}`}
			comments={comments}
			build={(quote, note) => refineCommentFrom(story, quote, note)}
		>
			<Stack spacing={1.5}>
				<RefineStoryBody
					{...body}
					criterionComments={criterionCommentsFor(story, comments)}
				/>
			</Stack>
		</QuestionCommentLayer>
	);
}
