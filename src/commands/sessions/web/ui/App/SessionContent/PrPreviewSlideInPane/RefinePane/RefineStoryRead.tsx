import { Typography } from "@mui/material";
import { RefineAddCriterion } from "./RefineAddCriterion";
import { RefineCriteriaHeading } from "./RefineCriteriaHeading";
import { RefineCriteriaRead } from "./RefineCriteriaRead";
import type { RefineCriterionActions } from "./RefineCriterionActions";
import { RefineNarrativeRead } from "./RefineNarrativeRead";
import type { RefineFixActions } from "./RefineFixActions";
import type { RefineStoryDraft } from "./RefineStoryDraft";
import type { RefineVerdictAction } from "./RefineVerdictAction";

export function RefineStoryRead({
	story,
	actions,
	onVerdict,
	onFix,
}: {
	story: RefineStoryDraft;
	actions: RefineCriterionActions | undefined;
	onVerdict: RefineVerdictAction;
	onFix: RefineFixActions;
}) {
	return (
		<>
			<Typography variant="h6">{story.title || "Untitled"}</Typography>
			<RefineNarrativeRead narrative={story.narrative} />
			<RefineCriteriaHeading story={story} />
			<RefineCriteriaRead
				story={story}
				actions={actions}
				onVerdict={onVerdict}
				onFix={onFix}
			/>
			{actions && <RefineAddCriterion onAdd={actions.add} />}
		</>
	);
}
