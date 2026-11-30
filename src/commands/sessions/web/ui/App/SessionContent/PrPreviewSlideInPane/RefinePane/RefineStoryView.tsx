import { Alert, Stack } from "@mui/material";
import { useState } from "react";
import { QuestionCommentLayer } from "../../../QuestionCommentLayer";
import type { HighLevelDiffComments } from "../HighLevelDiffComments";
import { refineCommentFrom } from "./refineCommentFrom";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { RefineStoryEdit } from "./RefineStoryEdit";
import { RefineStoryHeader } from "./RefineStoryHeader";
import { RefineStoryRead } from "./RefineStoryRead";

type RefineStoryViewProps = {
	story: RefineStoryDraft;
	comments: HighLevelDiffComments;
	pushing: boolean;
	error: string | null;
	onChange: (story: RefineStoryDraft) => void;
	onPush: () => void;
};

export function RefineStoryView({
	story,
	comments,
	pushing,
	error,
	onChange,
	onPush,
}: RefineStoryViewProps) {
	const [editing, setEditing] = useState(false);
	const Body = editing ? RefineStoryEdit : RefineStoryRead;
	return (
		<Stack spacing={1.5} sx={{ p: 2 }}>
			<RefineStoryHeader
				story={story}
				editing={editing}
				pushing={pushing}
				onToggleEdit={() => setEditing(!editing)}
				onPush={onPush}
			/>
			<QuestionCommentLayer
				path={`${story.repo}#${story.number}`}
				comments={comments}
				build={(quote, note) => refineCommentFrom(story, quote, note)}
			>
				<Stack spacing={1.5}>
					<Body story={story} onChange={onChange} />
				</Stack>
			</QuestionCommentLayer>
			{error && <Alert severity="error">{error}</Alert>}
		</Stack>
	);
}
