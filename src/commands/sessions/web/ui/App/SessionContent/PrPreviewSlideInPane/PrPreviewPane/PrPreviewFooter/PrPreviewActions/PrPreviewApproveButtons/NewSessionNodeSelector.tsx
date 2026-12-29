import LockIcon from "@mui/icons-material/LockOutlined";
import Stack from "@mui/material/Stack";
import { NodeOptionLabel } from "../../../../../../AppShell/NodeOptionLabel";
import { PinnedNodeCaption } from "../../../../../../PinnedNodeCaption";
import type { NewSessionNode } from "../../../usePrPane/useNewSessionSettings/useNewSessionNode";
import { StartNodePicker } from "./StartNodePicker";

export function NewSessionNodeSelector({
	node: { nodes, options, selected, pin, pick },
}: {
	node: NewSessionNode;
}) {
	if (!pin)
		return (
			<StartNodePicker
				nodes={nodes}
				options={options}
				selected={selected}
				onPick={pick}
			/>
		);
	return (
		<Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
			<PinnedNodeCaption />
			<Stack
				component="span"
				direction="row"
				spacing={0.75}
				sx={{ alignItems: "center", color: "text.secondary" }}
			>
				<LockIcon aria-hidden sx={{ fontSize: 14 }} />
				<NodeOptionLabel nodes={nodes} name={pin.node} />
			</Stack>
		</Stack>
	);
}
