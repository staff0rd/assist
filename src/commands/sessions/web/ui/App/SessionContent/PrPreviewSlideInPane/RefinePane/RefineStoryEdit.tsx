import { Stack, Typography } from "@mui/material";
import { RefineCriteria } from "./RefineCriteria";
import type { RefineFixActions } from "./RefineFixActions";
import { RefineNarrativeFields } from "./RefineNarrativeFields";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import { RefineTitleField } from "./RefineTitleField";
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
			<RefineTitleField
				title={story.title}
				onChange={(title) => onChange({ ...story, title })}
			/>
			<RefineNarrativeFields
				narrative={story.narrative}
				onChange={(narrative) => onChange({ ...story, narrative })}
			/>
			<RefineCriteria story={story} onChange={onChange} onVerdict={onVerdict} />
			<Typography variant="caption" sx={{ color: "text.disabled" }}>
				Enter adds a criterion · Tab indents · Shift+Tab outdents · drag the
				grip to reorder
			</Typography>
		</Stack>
	);
}
