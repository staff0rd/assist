import { useRef } from "react";
import type { PinnedNode } from "../../../../../../pinnedNodeState";
import type { NodeClone } from "../../../../../../useNodeClones";
import { useNodeSelectionContext } from "../../../../../../useNodeSelectionContext";
import { MachineOptionLabel } from "./MachineSelector/MachineOptionLabel";
import { PinnedMachineSelector } from "./MachineSelector/PinnedMachineSelector";
import { SegmentedRadioGroup } from "./SegmentedRadioGroup";

export function MachineSelector({
	value,
	pin,
	onChange,
	cloneState,
}: {
	value: string | undefined;
	pin?: PinnedNode;
	onChange: (node: string) => void;
	cloneState: (node: string | undefined) => NodeClone;
}) {
	const { nodes, names, visible } = useNodeSelectionContext();
	const groupRef = useRef<HTMLDivElement>(null);
	if (nodes && pin && (visible || pin.error))
		return (
			<PinnedMachineSelector
				nodes={nodes}
				pin={pin}
				clone={cloneState(pin.node)}
			/>
		);
	if (!visible || !nodes || !value) return null;

	return (
		<SegmentedRadioGroup
			label="Node"
			options={names}
			value={value}
			onChange={onChange}
			optionLabel={(name) => (
				<MachineOptionLabel
					nodes={nodes}
					name={name}
					clone={cloneState(name)}
				/>
			)}
			groupRef={groupRef}
			autoFocus={false}
			onTrack={() => {}}
		/>
	);
}
