import { Box, InputBase, Typography } from "@mui/material";
import type { RefineNarrative } from "../../../../../../../github/issue/refine/refineStoriesSchema";

const FIELDS: [keyof RefineNarrative, string][] = [
	["asA", "As a"],
	["iWant", "I want"],
	["soThat", "so that"],
];

export function RefineNarrativeFields({
	narrative,
	onChange,
}: {
	narrative: RefineNarrative;
	onChange: (narrative: RefineNarrative) => void;
}) {
	return (
		<Box
			sx={{
				display: "grid",
				gridTemplateColumns: "max-content minmax(0, 1fr)",
				columnGap: 1.5,
				rowGap: 0.5,
				alignItems: "baseline",
				bgcolor: "action.hover",
				borderRadius: 1,
				px: 1.5,
				py: 1,
			}}
		>
			{FIELDS.map(([key, label]) => (
				<Box key={key} sx={{ display: "contents" }}>
					<Typography
						variant="body2"
						sx={{ fontWeight: 600, color: "text.secondary" }}
					>
						{label}
					</Typography>
					<InputBase
						multiline
						fullWidth
						value={narrative[key]}
						inputProps={{ "aria-label": label }}
						onChange={(e) => onChange({ ...narrative, [key]: e.target.value })}
					/>
				</Box>
			))}
		</Box>
	);
}
