import AddIcon from "@mui/icons-material/Add";
import { Button } from "@mui/material";
import { refineGhostButtonSx } from "./refineGhostButtonSx";

export function RefineRailActions({ onAddStory }: { onAddStory: () => void }) {
	return (
		<Button
			size="small"
			color="inherit"
			startIcon={<AddIcon />}
			onClick={onAddStory}
			sx={[refineGhostButtonSx, { mt: 1, ml: 1 }]}
			data-preview-skip
		>
			Add story
		</Button>
	);
}
