import { type ReactNode, useMemo } from "react";
import type { NodesState } from "../../../types";
import { WrapUpContext } from "./useWrapUpContext";
import { useWrapUpRuns } from "./useWrapUpRuns";

function offlineNodeNames(nodes: NodesState | null): Set<string> {
	return new Set(
		(nodes?.links ?? [])
			.filter((link) => link.state !== "connected")
			.map((link) => link.name),
	);
}

export function WrapUpProvider({
	send,
	nodes,
	children,
}: {
	send: (sessionIds: string[], note: string) => void;
	nodes: NodesState | null;
	children: ReactNode;
}) {
	const runs = useWrapUpRuns(send);
	const offlineNodes = useMemo(() => offlineNodeNames(nodes), [nodes]);
	const value = useMemo(
		() => ({ ...runs, offlineNodes }),
		[runs, offlineNodes],
	);
	return (
		<WrapUpContext.Provider value={value}>{children}</WrapUpContext.Provider>
	);
}
