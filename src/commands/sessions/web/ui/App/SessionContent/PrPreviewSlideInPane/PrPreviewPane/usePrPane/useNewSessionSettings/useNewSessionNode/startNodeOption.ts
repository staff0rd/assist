import type { PreviewStartTarget } from "../../../../../../../../../shared/PreviewDecision";
import type { NodesState } from "../../../../../../../types";
import type { NodeClone } from "../../../../../../../useNodeClones";
import type { StartNodeOption } from "../../../PrPreviewFooter/PrPreviewActions/PrPreviewApproveButtons/useStartNodeChoice";
import { isOffline } from "./isOffline";

export function startNodeOption(
	nodes: NodesState,
	name: string,
	clone: NodeClone,
	picked: PreviewStartTarget | undefined,
): StartNodeOption {
	if (isOffline(nodes, name)) return { name, unavailable: "offline" };
	// why: a kept pick opens before its node has answered the clone lookup, and must not show the default meanwhile
	if (
		(clone.kind === "looking" || clone.kind === "unavailable") &&
		picked?.node === name
	)
		return { name, cwd: picked.cwd };
	return clone.kind === "cloned"
		? { name, cwd: clone.cwd }
		: { name, unavailable: "no clone" };
}
