import { Box, Typography } from "@mui/material";
import type { RefineNarrative } from "../../../../../../../github/issue/refine/refineStoriesSchema";
import { narrativeFieldLabels } from "./narrativeFieldLabels";
import { refineNarrativeLabelSx } from "./refineNarrativeLabelSx";
import { refineNarrativeSx } from "./refineNarrativeSx";

export function RefineNarrativeRead({
	narrative,
}: {
	narrative: RefineNarrative;
}) {
	if (!Object.values(narrative).some((value) => value.trim()))
		return (
			<Typography variant="body2" sx={{ color: "text.secondary" }}>
				No As a / I want / so that.
			</Typography>
		);
	return (
		<Box sx={refineNarrativeSx}>
			{narrativeFieldLabels.map(([key, label]) => (
				<Box key={key} sx={{ display: "contents" }}>
					<Typography variant="body2" sx={refineNarrativeLabelSx}>
						{label}
					</Typography>
					<Typography variant="body2">{narrative[key]}</Typography>
				</Box>
			))}
		</Box>
	);
}
