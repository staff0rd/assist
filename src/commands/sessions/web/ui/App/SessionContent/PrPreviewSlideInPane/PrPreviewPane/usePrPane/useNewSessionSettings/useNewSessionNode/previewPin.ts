import { pinnedNodeError } from "../../../../../../../pinnedNodeError";
import {
	type PinnedNode,
	pinnedNodeState,
} from "../../../../../../../pinnedNodeState";
import type { NodesState } from "../../../../../../../types";
import type { NodeClone } from "../../../../../../../useNodeClones";

/** The node a preview's repo is pinned to, unavailable too when it is known to have no clone. */
export function previewPin(
	nodes: NodesState,
	node: string,
	clone: NodeClone | undefined,
): PinnedNode {
	const pin = pinnedNodeState(nodes, node);
	if (pin.error || clone?.kind !== "clonable") return pin;
	return { node, error: pinnedNodeError(node, "no clone of this repo") };
}
