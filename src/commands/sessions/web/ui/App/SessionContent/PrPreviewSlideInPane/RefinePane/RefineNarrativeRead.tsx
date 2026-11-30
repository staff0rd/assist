import { Box, Typography } from "@mui/material";
import type { RefineNarrative } from "../../../../../../../github/issue/refine/refineStoriesSchema";
import { narrativeFieldLabels } from "./narrativeFieldLabels";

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
		<Box
			sx={{
				display: "grid",
				gridTemplateColumns: "max-content minmax(0, 1fr)",
				columnGap: 1.5,
				rowGap: 0.5,
				bgcolor: "action.hover",
				borderRadius: 1,
				px: 1.5,
				py: 1,
			}}
		>
			{narrativeFieldLabels.map(([key, label]) => (
				<Box key={key} sx={{ display: "contents" }}>
					<Typography
						variant="body2"
						sx={{ fontWeight: 600, color: "text.secondary" }}
					>
						{label}
					</Typography>
					<Typography variant="body2">{narrative[key]}</Typography>
				</Box>
			))}
		</Box>
	);
}
