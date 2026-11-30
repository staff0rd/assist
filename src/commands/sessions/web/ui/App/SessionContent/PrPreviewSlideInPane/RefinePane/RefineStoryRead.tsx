import { Typography } from "@mui/material";
import { RefineCriteriaHeading } from "./RefineCriteriaHeading";
import { RefineCriteriaRead } from "./RefineCriteriaRead";
import { RefineNarrativeRead } from "./RefineNarrativeRead";
import type { RefineFixActions } from "./RefineFixActions";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import type { RefineVerdictAction } from "./RefineVerdictAction";

export function RefineStoryRead({
	story,
	onVerdict,
	onFix,
}: {
	story: RefineStoryDraft;
	onChange: (story: RefineStoryDraft) => void;
	onVerdict: RefineVerdictAction;
	onFix: RefineFixActions;
}) {
	return (
		<>
			<Typography variant="h6">{story.title}</Typography>
			<RefineNarrativeRead narrative={story.narrative} />
			<RefineCriteriaHeading story={story} />
			<RefineCriteriaRead story={story} onVerdict={onVerdict} onFix={onFix} />
		</>
	);
}
