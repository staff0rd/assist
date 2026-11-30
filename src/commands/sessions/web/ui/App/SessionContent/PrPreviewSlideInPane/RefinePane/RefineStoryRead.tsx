import { Typography } from "@mui/material";
import { RefineCriteriaHeading } from "./RefineCriteriaHeading";
import { RefineCriteriaRead } from "./RefineCriteriaRead";
import { RefineNarrativeRead } from "./RefineNarrativeRead";
import type { RefineStoryDraft } from "./RefineStoryDraft";

export function RefineStoryRead({
	story,
	onChange,
}: {
	story: RefineStoryDraft;
	onChange: (story: RefineStoryDraft) => void;
}) {
	return (
		<>
			<Typography variant="h6">{story.title}</Typography>
			<RefineNarrativeRead narrative={story.narrative} />
			<RefineCriteriaHeading story={story} />
			<RefineCriteriaRead story={story} onChange={onChange} />
		</>
	);
}
