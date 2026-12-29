import LockIcon from "@mui/icons-material/LockOutlined";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import { useRef } from "react";
import type { PinnedNode } from "../../../../../../../pinnedNodeState";
import type { NodesState } from "../../../../../../../types";
import type { NodeClone } from "../../../../../../../useNodeClones";
import { PinnedNodeCaption } from "../../../../../../PinnedNodeCaption";
import { SegmentedRadioGroup } from "../SegmentedRadioGroup";
import { MachineOptionLabel } from "./MachineOptionLabel";

export function PinnedMachineSelector({
	nodes,
	pin,
	clone,
}: {
	nodes: NodesState;
	pin: PinnedNode;
	clone: NodeClone;
}) {
	const groupRef = useRef<HTMLDivElement>(null);
	return (
		<Stack spacing={1}>
			<Stack direction="row" spacing={1.25} sx={{ alignItems: "center" }}>
				<SegmentedRadioGroup
					label="Node"
					options={[pin.node]}
					value={pin.node}
					onChange={() => {}}
					optionLabel={(name) => (
						<Box
							component="span"
							sx={{ display: "inline-flex", alignItems: "center", gap: 0.75 }}
						>
							<LockIcon aria-hidden sx={{ fontSize: 12 }} />
							<MachineOptionLabel nodes={nodes} name={name} clone={clone} />
						</Box>
					)}
					groupRef={groupRef}
					autoFocus={false}
					onTrack={() => {}}
					disabled
				/>
				<PinnedNodeCaption />
			</Stack>
			{pin.error && (
				<Alert severity="error" sx={{ py: 0, fontSize: 12 }}>
					{pin.error}
				</Alert>
			)}
		</Stack>
	);
}
