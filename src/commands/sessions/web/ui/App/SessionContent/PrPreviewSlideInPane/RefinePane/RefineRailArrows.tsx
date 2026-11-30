import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import ArrowDropUpIcon from "@mui/icons-material/ArrowDropUp";
import { IconButton, Stack } from "@mui/material";

export function RefineRailArrows({
	label,
	first,
	last,
	onMove,
}: {
	label: string;
	first: boolean;
	last: boolean;
	onMove: (offset: -1 | 1) => void;
}) {
	return (
		<Stack
			className="refine-rail-arrows"
			sx={{ justifyContent: "center" }}
			data-preview-skip
		>
			<IconButton
				size="small"
				aria-label={`Move ${label} up`}
				disabled={first}
				onClick={() => onMove(-1)}
				sx={{ p: 0 }}
			>
				<ArrowDropUpIcon fontSize="small" />
			</IconButton>
			<IconButton
				size="small"
				aria-label={`Move ${label} down`}
				disabled={last}
				onClick={() => onMove(1)}
				sx={{ p: 0 }}
			>
				<ArrowDropDownIcon fontSize="small" />
			</IconButton>
		</Stack>
	);
}
