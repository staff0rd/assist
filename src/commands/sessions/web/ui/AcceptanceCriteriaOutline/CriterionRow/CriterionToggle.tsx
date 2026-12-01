import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { IconButton } from "@mui/material";
import { criterionToggleSx } from "../../criterionRowSx";

export function CriterionToggle({
	number,
	descendants,
	collapsed,
	onToggle,
}: {
	number: string;
	descendants: number;
	collapsed: boolean;
	onToggle: () => void;
}) {
	if (descendants === 0)
		return (
			<IconButton
				size="small"
				sx={{ ...criterionToggleSx(false), visibility: "hidden" }}
				aria-hidden="true"
				tabIndex={-1}
				disabled
			>
				<ExpandMoreIcon fontSize="inherit" />
			</IconButton>
		);
	return (
		<IconButton
			size="small"
			sx={criterionToggleSx(collapsed)}
			aria-expanded={!collapsed}
			aria-label={`${collapsed ? "Expand" : "Collapse"} criterion ${number}`}
			onClick={onToggle}
		>
			<ExpandMoreIcon fontSize="inherit" />
		</IconButton>
	);
}
