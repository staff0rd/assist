import { createContext, useContext } from "react";
import type { CpuReading } from "../../../../../shared/CpuReading";

/** Each connected node's latest reading by name; absent until its first response arrives. */
export type NodeCpuReadings = Record<string, CpuReading | "unavailable">;

export const NodeCpuContext = createContext<NodeCpuReadings>({});

export function useNodeCpuContext(): NodeCpuReadings {
	return useContext(NodeCpuContext);
}
