import { useNodeSelectionContext } from "../../../useNodeSelectionContext";
import { CpuReadout } from "./NodeCpu/CpuReadout";
import { useNodeCpuContext } from "./useNodeCpuContext";

export function NodeCpu() {
	const { nodes, visible, selected } = useNodeSelectionContext();
	const readings = useNodeCpuContext();
	if (!nodes || !selected) return null;
	const local = selected === nodes.local;
	const link = nodes.links.find(({ name }) => name === selected);
	if (!local && link?.state !== "connected") return null;
	const reading = readings[selected];
	if (reading === "unavailable") return null;

	return (
		<CpuReadout
			reading={reading}
			machine={visible ? selected : "This machine"}
			besidePicker={visible}
		/>
	);
}
