import UnfoldLessIcon from "@mui/icons-material/UnfoldLess";
import { Box, Button } from "@mui/material";
import type { AcceptanceCriterion } from "../splitAcceptanceCriteria";
import { parentCriteria } from "./parentCriteria";

const headerSx = { display: "flex", justifyContent: "flex-end" } as const;

const buttonSx = {
	py: 0,
	px: 0.75,
	minWidth: 0,
	fontSize: "0.75rem",
	textTransform: "none",
	"& .MuiButton-startIcon": { mr: 0.5 },
} as const;

export function CriteriaOutlineHeader({
	items,
	onCollapseAll,
}: {
	items: AcceptanceCriterion[];
	onCollapseAll: () => void;
}) {
	if (parentCriteria(items).length === 0) return null;
	return (
		<Box sx={headerSx}>
			<Button
				size="small"
				color="primary"
				sx={buttonSx}
				startIcon={<UnfoldLessIcon fontSize="inherit" />}
				onClick={onCollapseAll}
			>
				Collapse all
			</Button>
		</Box>
	);
}
