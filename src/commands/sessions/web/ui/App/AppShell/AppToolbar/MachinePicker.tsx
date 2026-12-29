import MenuItem from "@mui/material/MenuItem";
import { useNodeSelectionContext } from "../../../useNodeSelectionContext";
import { NodeMenu } from "../NodeMenu";
import { NodeOptionLabel } from "../NodeOptionLabel";

const buttonSx = { ml: 1, textTransform: "none", fontSize: 12 } as const;

export function MachinePicker() {
	const { nodes, names, visible, selected, select } = useNodeSelectionContext();
	if (!visible || !nodes || !selected) return null;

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
						sx={{ fontSize: 13 }}
					>
						<NodeOptionLabel nodes={nodes} name={name} showVersion />
					</MenuItem>
				))
			}
		/>
	);
}
