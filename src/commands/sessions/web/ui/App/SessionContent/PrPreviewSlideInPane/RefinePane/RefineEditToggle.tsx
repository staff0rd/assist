import CheckIcon from "@mui/icons-material/Check";
import EditIcon from "@mui/icons-material/Edit";
import { Button } from "@mui/material";
import { refineGhostButtonSx } from "./refineGhostButtonSx";

export function RefineEditToggle({
	editing,
	onToggle,
}: {
	editing: boolean;
	onToggle: () => void;
}) {
	if (editing)
		return (
			<Button
				size="small"
				variant="outlined"
				startIcon={<CheckIcon />}
				onClick={onToggle}
			>
				Done editing
			</Button>
		);
	return (
		<Button
			size="small"
			color="inherit"
			startIcon={<EditIcon />}
			sx={refineGhostButtonSx}
			onClick={onToggle}
		>
			Edit
		</Button>
	);
}
