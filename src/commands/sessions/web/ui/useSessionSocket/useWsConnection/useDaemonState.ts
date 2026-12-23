import { useState } from "react";
import type { NodesState } from "../../types";
import { useSwitchRequest } from "./useSwitchRequest";

export function useDaemonState() {
	const [activeByRepo, setActiveByRepo] = useState<Record<string, string>>({});
	const [daemonVersion, setDaemonVersion] = useState<string | null>(null);
	const [nodes, setNodes] = useState<NodesState | null>(null);
	const switching = useSwitchRequest();
	return {
		...switching,
		activeByRepo,
		setActiveByRepo,
		daemonVersion,
		setDaemonVersion,
		nodes,
		setNodes,
	};
}
