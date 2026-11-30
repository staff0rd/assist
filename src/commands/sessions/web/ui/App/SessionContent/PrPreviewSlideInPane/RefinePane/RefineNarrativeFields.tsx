import { Box, InputBase, Typography } from "@mui/material";
import type { RefineNarrative } from "../../../../../../../github/issue/refine/refineStoriesSchema";
import { narrativeFieldLabels } from "./narrativeFieldLabels";
import { refineInPlaceFieldSx } from "./refineInPlaceFieldSx";
import { refineNarrativeLabelSx } from "./refineNarrativeLabelSx";
import { refineNarrativeSx } from "./refineNarrativeSx";

export function RefineNarrativeFields({
	narrative,
	onChange,
}: {
	narrative: RefineNarrative;
	onChange: (narrative: RefineNarrative) => void;
}) {
	return (
		<Box sx={refineNarrativeSx}>
			{narrativeFieldLabels.map(([key, label]) => (
				<Box key={key} sx={{ display: "contents" }}>
					<Typography variant="body2" sx={refineNarrativeLabelSx}>
						{label}
					</Typography>
					<InputBase
						multiline
						fullWidth
						value={narrative[key]}
						inputProps={{ "aria-label": label }}
						sx={[refineInPlaceFieldSx, { typography: "body2" }]}
						onChange={(e) => onChange({ ...narrative, [key]: e.target.value })}
					/>
				</Box>
			))}
		</Box>
	);
}
