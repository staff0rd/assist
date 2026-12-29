import ListItemText from "@mui/material/ListItemText";
import MenuItem from "@mui/material/MenuItem";
import type { NodesState } from "../../../../../../../types";
import { NodeMenu } from "../../../../../../AppShell/NodeMenu";
import { NodeOptionLabel } from "../../../../../../AppShell/NodeOptionLabel";
import type { StartNodeOption } from "./useStartNodeChoice";

const buttonSx = { textTransform: "none" } as const;

export function StartNodePicker({
	nodes,
	options,
	selected,
	onPick,
}: {
	nodes: NodesState;
	options: StartNodeOption[];
	selected: string;
	onPick: (node: string) => void;
}) {
	return (
		<NodeMenu
			nodes={nodes}
			selected={selected}
			label="Start on node"
			sx={buttonSx}
			items={(close) =>
				options.map(({ name, unavailable }) => (
					<MenuItem
						key={name}
						disabled={!!unavailable}
						selected={name === selected}
						onClick={() => {
							onPick(name);
							close();
						}}
					>
						<ListItemText
							primary={<NodeOptionLabel nodes={nodes} name={name} />}
							secondary={unavailable}
						/>
					</MenuItem>
				))
			}
		/>
	);
}
