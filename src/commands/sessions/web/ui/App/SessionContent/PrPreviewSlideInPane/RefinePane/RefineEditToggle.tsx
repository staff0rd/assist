import CheckIcon from "@mui/icons-material/Check";
import EditIcon from "@mui/icons-material/Edit";
import { Button } from "@mui/material";

export function RefineEditToggle({
	editing,
	onToggle,
}: {
	editing: boolean;
	onToggle: () => void;
}) {
	return (
		<Button
			size="small"
			variant="outlined"
			startIcon={editing ? <CheckIcon /> : <EditIcon />}
			onClick={onToggle}
		>
			{editing ? "Done editing" : "Edit"}
		</Button>
	);
}
