import { Stack, TextField } from "@mui/material";
import { RefineCriteria } from "./RefineCriteria";
import { RefineNarrativeFields } from "./RefineNarrativeFields";
import type { RefineFixActions } from "./RefineFixActions";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import type { RefineVerdictAction } from "./RefineVerdictAction";

export function RefineStoryEdit({
	story,
	onChange,
	onVerdict,
}: {
	story: RefineStoryDraft;
	onChange: (story: RefineStoryDraft) => void;
	onVerdict: RefineVerdictAction;
	onFix: RefineFixActions;
}) {
	return (
		<Stack spacing={1.5} data-preview-skip>
			<TextField
				label="Title"
				size="small"
				fullWidth
				value={story.title}
				onChange={(e) => onChange({ ...story, title: e.target.value })}
			/>
			<RefineNarrativeFields
				narrative={story.narrative}
				onChange={(narrative) => onChange({ ...story, narrative })}
			/>
			<RefineCriteria story={story} onChange={onChange} onVerdict={onVerdict} />
		</Stack>
	);
}
