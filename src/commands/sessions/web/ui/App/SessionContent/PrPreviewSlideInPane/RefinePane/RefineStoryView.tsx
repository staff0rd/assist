import { Alert, Stack } from "@mui/material";
import { QuestionCommentLayer } from "../../../QuestionCommentLayer";
import type { HighLevelDiffComments } from "../HighLevelDiffComments";
import { refineCommentFrom } from "./refineCommentFrom";
import type { RefineFixActions } from "./RefineFixActions";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { RefineStoryEdit } from "./RefineStoryEdit";
import { RefineStoryHeader } from "./RefineStoryHeader";
import { RefineStoryRead } from "./RefineStoryRead";
import type { RefineVerdictAction } from "./RefineVerdictAction";
import { useEditReporting } from "./useEditReporting";

type RefineStoryViewProps = {
	story: RefineStoryDraft;
	comments: HighLevelDiffComments;
	pushing: boolean;
	error: string | null;
	onChange: (story: RefineStoryDraft) => void;
	onVerdict: RefineVerdictAction;
	onFix: RefineFixActions;
	onEdited: (story: RefineStoryDraft, changes: string[]) => void;
	onPush: () => void;
};

export function RefineStoryView({
	story,
	comments,
	pushing,
	error,
	onChange,
	onVerdict,
	onFix,
	onEdited,
	onPush,
}: RefineStoryViewProps) {
	const { editing, toggle } = useEditReporting(story, onEdited);
	const Body = editing ? RefineStoryEdit : RefineStoryRead;
	return (
		<Stack spacing={1.5} sx={{ p: 2 }}>
			<RefineStoryHeader
				story={story}
				editing={editing}
				pushing={pushing}
				onToggleEdit={toggle}
				onPush={onPush}
			/>
			<QuestionCommentLayer
				path={`${story.repo}#${story.number}`}
				comments={comments}
				build={(quote, note) => refineCommentFrom(story, quote, note)}
			>
				<Stack spacing={1.5}>
					<Body
						story={story}
						onChange={onChange}
						onVerdict={onVerdict}
						onFix={onFix}
					/>
				</Stack>
			</QuestionCommentLayer>
			{error && <Alert severity="error">{error}</Alert>}
		</Stack>
	);
}
