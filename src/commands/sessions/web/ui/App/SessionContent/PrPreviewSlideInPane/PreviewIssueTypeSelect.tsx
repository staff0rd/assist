import { Box, MenuItem, TextField } from "@mui/material";
import type { PaneIssueType } from "./PrPreviewPane/usePrPane/usePaneIssueType";

const NO_TYPE = "";

export function PreviewIssueTypeSelect({
	issueType,
}: {
	issueType: PaneIssueType;
}) {
	const { options, selected, setSelected } = issueType;
	if (!options) return null;
	return (
		<Box sx={{ px: 2, pb: 2 }}>
			<TextField
				select
				label="Type"
				size="small"
				value={selected ?? NO_TYPE}
				onChange={(event) => setSelected(event.target.value || null)}
				sx={{ minWidth: (t) => t.spacing(20) }}
			>
				<MenuItem value={NO_TYPE}>
					<em>No type</em>
				</MenuItem>
				{options.map((name) => (
					<MenuItem key={name} value={name}>
						{name}
					</MenuItem>
				))}
			</TextField>
		</Box>
	);
}
