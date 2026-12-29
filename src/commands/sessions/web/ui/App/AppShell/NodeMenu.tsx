import ComputerIcon from "@mui/icons-material/Computer";
import Button from "@mui/material/Button";
import Menu from "@mui/material/Menu";
import type { SxProps } from "@mui/material/styles";
import { type ReactNode, useState } from "react";
import type { NodesState } from "../../types";
import { NodeOptionLabel } from "./NodeOptionLabel";

/** A button naming the selected node, opening a menu of nodes; `items` is given what closes it. */
export function NodeMenu({
	nodes,
	selected,
	label,
	sx,
	items,
}: {
	nodes: NodesState;
	selected: string;
	label: string;
	sx: SxProps;
	items: (close: () => void) => ReactNode;
}) {
	const [anchor, setAnchor] = useState<HTMLElement | null>(null);
	const close = () => setAnchor(null);
	return (
		<>
			<Button
				size="small"
				color="inherit"
				startIcon={<ComputerIcon fontSize="small" />}
				aria-label={label}
				aria-haspopup="menu"
				onClick={(e) => setAnchor(e.currentTarget)}
				sx={sx}
			>
				<NodeOptionLabel nodes={nodes} name={selected} />
			</Button>
			<Menu anchorEl={anchor} open={!!anchor} onClose={close}>
				{items(close)}
			</Menu>
		</>
	);
}
