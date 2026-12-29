import { pinnedNodeError } from "./pinnedNodeError";
import type { NodesState } from "./types";

export type PinnedNode = { node: string; error?: string };

function unavailableReason(
	nodes: NodesState | null,
	node: string,
): string | undefined {
	if (!nodes || node === nodes.local) return undefined;
	const link = nodes.links.find((l) => l.name === node);
	if (!link) return "not linked";
	if (link.state === "connected") return undefined;
	return link.error
		? `link ${link.state} (${link.error})`
		: `link ${link.state}`;
}

export function pinnedNodeState(
	nodes: NodesState | null,
	node: string,
): PinnedNode {
	const reason = unavailableReason(nodes, node);
	if (!reason) return { node };
	return {
		node,
		error: pinnedNodeError(node, reason),
	};
}
