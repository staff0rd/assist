import DriveFileMoveIcon from "@mui/icons-material/DriveFileMove";
import { IconButton, Menu, MenuItem } from "@mui/material";
import { useState } from "react";
import type { RefineCriterionActions } from "./RefineCriterionActions";

export function RefineMoveCriterion({
	number,
	actions,
	onMove,
}: {
	number: string;
	actions: RefineCriterionActions;
	onMove: (toId: string | null) => void;
}) {
	const [anchor, setAnchor] = useState<HTMLElement | null>(null);
	const pick = (toId: string | null) => {
		setAnchor(null);
		onMove(toId);
	};
	return (
		<>
			<IconButton
				size="small"
				aria-label={`Move criterion ${number}`}
				onClick={(e) => setAnchor(e.currentTarget)}
			>
				<DriveFileMoveIcon fontSize="small" />
			</IconButton>
			<Menu
				anchorEl={anchor}
				open={anchor !== null}
				onClose={() => setAnchor(null)}
			>
				{actions.targets.map((target) => (
					<MenuItem key={target.id} onClick={() => pick(target.id)}>
						{`Move to ${target.label}`}
					</MenuItem>
				))}
				<MenuItem onClick={() => pick(null)}>Move to a new story</MenuItem>
			</Menu>
		</>
	);
}
