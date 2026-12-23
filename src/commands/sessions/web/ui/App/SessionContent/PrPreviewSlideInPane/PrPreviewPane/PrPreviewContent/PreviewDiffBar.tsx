import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import { sessionTextSize } from "../../../../sessionTextSize";
import { diffStatus } from "./PreviewDiffBar/diffStatus";
import type { PreviewDiff } from "./usePreviewDiff";

const barSx = {
	display: "flex",
	alignItems: "center",
	flexWrap: "wrap",
	gap: 0.5,
	px: 2,
	py: 1,
	borderBottom: 1,
	borderColor: "divider",
} as const;

const statusSx = {
	mr: "auto",
	color: "text.secondary",
	fontSize: sessionTextSize(13),
} as const;

export function PreviewDiffBar({ diff }: { diff: PreviewDiff }) {
	const { view, setView, count, step } = diff;
	return (
		<Box sx={barSx}>
			<Box component="output" aria-live="polite" sx={statusSx}>
				{diffStatus(diff)}
			</Box>
			{view === "changes" && count > 0 && (
				<>
					<IconButton aria-label="Previous change" onClick={() => step(-1)}>
						<ArrowUpwardIcon />
					</IconButton>
					<IconButton aria-label="Next change" onClick={() => step(1)}>
						<ArrowDownwardIcon />
					</IconButton>
				</>
			)}
			<ToggleButtonGroup
				exclusive
				value={view}
				aria-label="Show"
				onChange={(_event, next: typeof view | null) => next && setView(next)}
			>
				<ToggleButton value="changes">Changes</ToggleButton>
				<ToggleButton value="result">Result</ToggleButton>
			</ToggleButtonGroup>
		</Box>
	);
}
