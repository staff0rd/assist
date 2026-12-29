import type { NodesState } from "../../../../../../../types";
import type { NodeClone } from "../../../../../../../useNodeClones";
import type { NewSessionNode } from "../useNewSessionNode";
import { previewPin } from "./previewPin";

export function pinnedSessionNode(
	nodes: NodesState,
	node: string,
	clone: NodeClone | undefined,
): NewSessionNode | undefined {
	const pin = previewPin(nodes, node, clone);
	if (nodes.links.length === 0 && !pin.error) return undefined;
	return { nodes, options: [], selected: node, pin, pick: () => {} };
}
