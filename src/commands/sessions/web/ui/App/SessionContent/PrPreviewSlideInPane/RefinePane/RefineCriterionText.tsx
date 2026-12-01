import { Typography } from "@mui/material";
import { foldCriterionRows } from "./foldCriterionRows";
import type { RefineStoryDraft } from "./RefineStoryDraft";

export function RefineCriterionText({
	number,
	story,
	index,
}: {
	number: string;
	story: RefineStoryDraft;
	index: number;
}) {
	return (
		<>
			<Typography
				variant="body2"
				sx={{
					fontFamily: "fontFamilyMono",
					color: "text.secondary",
					textAlign: "right",
					pt: 0.25,
				}}
			>
				{`${number}.`}
			</Typography>
			<Typography variant="body2" sx={{ whiteSpace: "pre-wrap", pt: 0.25 }}>
				{foldCriterionRows(story.criteria)[index]}
			</Typography>
		</>
	);
}
