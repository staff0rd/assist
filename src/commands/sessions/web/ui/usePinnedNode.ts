import { type PinnedNode, pinnedNodeState } from "./pinnedNodeState";
import { useNodeSelectionContext } from "./useNodeSelectionContext";
import { useRepoSelectionContext } from "./useRepoSelectionContext";

export function usePinnedNode(cwd: string | undefined): PinnedNode | undefined {
	const { pinOf } = useRepoSelectionContext();
	const { nodes } = useNodeSelectionContext();
	const pin = cwd ? pinOf(cwd) : undefined;
	return pin ? pinnedNodeState(nodes, pin) : undefined;
}
