import { useNodeSelectionContext } from "../../../../../useNodeSelectionContext";
import { usePinnedNode } from "../../../../../usePinnedNode";

/** The draft's node: the repo's `sessions.node` pin when set, else the selected machine. */
export function useDraftNode(cwd: string) {
	const { visible, selected } = useNodeSelectionContext();
	const chosen = visible ? selected : undefined;
	const pin = usePinnedNode(cwd);
	const node = pin && (visible || pin.error) ? pin.node : chosen;
	return { pin, node, defaultsNode: pin?.error ? chosen : node };
}
