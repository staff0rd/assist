import { useNodeSelectionContext } from "../../../useNodeSelectionContext";
import { PolledCpu } from "./NodeCpu/PolledCpu";

export function NodeCpu() {
	const { nodes, visible, selected } = useNodeSelectionContext();
	if (!nodes || !selected) return null;
	const local = selected === nodes.local;
	const link = nodes.links.find(({ name }) => name === selected);
	if (!local && link?.state !== "connected") return null;

	// why: keyed by node so a switch remounts, never painting the previous node's reading under the new name
	return (
		<PolledCpu
			key={selected}
			node={local ? undefined : selected}
			machine={visible ? selected : "This machine"}
			besidePicker={visible}
		/>
	);
}
