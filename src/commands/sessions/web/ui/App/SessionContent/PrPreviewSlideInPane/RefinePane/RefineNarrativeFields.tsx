import { Stack, TextField } from "@mui/material";
import type { RefineNarrative } from "../../../../../../../github/issue/refine/refineStoriesSchema";
import { narrativeFieldLabels } from "./narrativeFieldLabels";

export function RefineNarrativeFields({
	narrative,
	onChange,
}: {
	narrative: RefineNarrative;
	onChange: (narrative: RefineNarrative) => void;
}) {
	return (
		<Stack spacing={1}>
			{narrativeFieldLabels.map(([key, label]) => (
				<TextField
					key={key}
					label={label}
					size="small"
					multiline
					fullWidth
					value={narrative[key]}
					onChange={(e) => onChange({ ...narrative, [key]: e.target.value })}
				/>
			))}
		</Stack>
	);
}
