import { Alert, Stack } from "@mui/material";
import type { HighLevelDiffComments } from "../HighLevelDiffComments";
import type { RefineFixActions } from "./RefineFixActions";
import { RefineStoryContent } from "./RefineStoryContent";
import type { RefineStoryActions } from "./RefineStoryActions";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { RefineStoryTop } from "./RefineStoryTop";
import type { RefineVerdictAction } from "./RefineVerdictAction";
import { useEditReporting } from "./useEditReporting";

type RefineStoryViewProps = {
	story: RefineStoryDraft;
	comments: HighLevelDiffComments;
	pushing: boolean;
	error: string | null;
	actions: RefineStoryActions;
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
	actions,
	onChange,
	onVerdict,
	onFix,
	onEdited,
	onPush,
}: RefineStoryViewProps) {
	const { editing, toggle } = useEditReporting(
		story,
		onEdited,
		story.number === 0 && !story.title.trim(),
	);
	return (
		<Stack spacing={1.5} sx={{ p: 2 }}>
			<RefineStoryTop
				story={story}
				editing={editing}
				pushing={pushing}
				actions={actions}
				onToggleEdit={toggle}
				onPush={onPush}
			/>
			<RefineStoryContent
				comments={comments}
				story={story}
				editing={editing}
				actions={actions}
				onChange={onChange}
				onVerdict={onVerdict}
				onFix={onFix}
			/>
			{error && <Alert severity="error">{error}</Alert>}
		</Stack>
	);
}
