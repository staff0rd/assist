import MenuItem from "@mui/material/MenuItem";
import { useNodeSelectionContext } from "../../../useNodeSelectionContext";
import { NodeMenu } from "../NodeMenu";
import { NodeOptionLabel } from "../NodeOptionLabel";
import { NodeRowCpu } from "./MachinePicker/NodeRowCpu";
import { useNodeCpuContext } from "./useNodeCpuContext";

const buttonSx = { ml: 1, textTransform: "none", fontSize: 12 } as const;

const rowSx = {
	display: "grid",
	gridTemplateColumns: "1fr auto",
	alignItems: "center",
	columnGap: 3,
	fontSize: 13,
} as const;

export function MachinePicker() {
	const { nodes, names, visible, selected, select } = useNodeSelectionContext();
	const readings = useNodeCpuContext();
	if (!visible || !nodes || !selected) return null;
	const connected = (name: string) =>
		name === nodes.local ||
		nodes.links.some((l) => l.name === name && l.state === "connected");

	return (
		<NodeMenu
			nodes={nodes}
			selected={selected}
			label="Node"
			sx={buttonSx}
			items={(close) =>
				names.map((name) => (
					<MenuItem
						key={name}
						selected={name === selected}
						onClick={() => {
							select(name);
							close();
						}}
						sx={rowSx}
					>
						<NodeOptionLabel nodes={nodes} name={name} showVersion />
						<NodeRowCpu
							reading={connected(name) ? readings[name] : undefined}
						/>
					</MenuItem>
				))
			}
		/>
	);
}
