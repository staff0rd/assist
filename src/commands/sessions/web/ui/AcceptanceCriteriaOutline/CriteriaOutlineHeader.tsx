import UnfoldLessIcon from "@mui/icons-material/UnfoldLess";
import UnfoldMoreIcon from "@mui/icons-material/UnfoldMore";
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
	collapsed,
	onCollapseAll,
	onExpandAll,
}: {
	items: AcceptanceCriterion[];
	collapsed: ReadonlySet<number>;
	onCollapseAll: () => void;
	onExpandAll: () => void;
}) {
	const parents = parentCriteria(items);
	if (parents.length === 0) return null;
	const allCollapsed = parents.every((index) => collapsed.has(index));
	const label = allCollapsed ? "Expand all" : "Collapse all";
	const Icon = allCollapsed ? UnfoldMoreIcon : UnfoldLessIcon;
	return (
		<Box sx={headerSx}>
			<Button
				size="small"
				color="primary"
				sx={buttonSx}
				aria-label={label}
				startIcon={<Icon fontSize="inherit" />}
				onClick={allCollapsed ? onExpandAll : onCollapseAll}
			>
				{label}
			</Button>
		</Box>
	);
}
