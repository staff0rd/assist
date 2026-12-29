import type { NodesState } from "../../../../../../../types";
import type { NodeClone } from "../../../../../../../useNodeClones";
import type { StartNodeOption } from "../../../PrPreviewFooter/PrPreviewActions/PrPreviewApproveButtons/useStartNodeChoice";
import { isOffline } from "./isOffline";

export function startNodeOption(
	nodes: NodesState,
	name: string,
	clone: NodeClone,
): StartNodeOption {
	if (isOffline(nodes, name)) return { name, unavailable: "offline" };
	return clone.kind === "cloned"
		? { name, cwd: clone.cwd }
		: { name, unavailable: "no clone" };
}
