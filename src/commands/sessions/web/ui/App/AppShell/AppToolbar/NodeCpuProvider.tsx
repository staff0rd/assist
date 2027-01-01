import { type ReactNode, useCallback, useState } from "react";
import type { CpuReading } from "../../../../../shared/CpuReading";
import { useNodeSelectionContext } from "../../../useNodeSelectionContext";
import { connectedNodeNames } from "./NodeCpuProvider/connectedNodeNames";
import { NodeCpuPoller } from "./NodeCpuProvider/NodeCpuPoller";
import { NodeCpuContext, type NodeCpuReadings } from "./useNodeCpuContext";

/** Polls every connected node's CPU independently, whichever node is selected. */
export function NodeCpuProvider({ children }: { children: ReactNode }) {
	const { nodes } = useNodeSelectionContext();
	const [readings, setReadings] = useState<NodeCpuReadings>({});
	const report = useCallback(
		(name: string, reading: CpuReading | "unavailable" | undefined) =>
			setReadings(({ [name]: _, ...rest }) =>
				reading === undefined ? rest : { ...rest, [name]: reading },
			),
		[],
	);

	return (
		<NodeCpuContext.Provider value={readings}>
			{nodes &&
				connectedNodeNames(nodes).map((name) => (
					<NodeCpuPoller
						key={name}
						name={name}
						node={name === nodes.local ? undefined : name}
						report={report}
					/>
				))}
			{children}
		</NodeCpuContext.Provider>
	);
}
