import type { NodesState } from "../../../../../../../types";
import { useNodeClones } from "../../../../../../../useNodeClones";
import { useRepoSelectionContext } from "../../../../../../../useRepoSelectionContext";
import { repoWithOrigin } from "../../../PrPreviewFooter/PrPreviewActions/PrPreviewApproveButtons/repoWithOrigin";
import { isOffline } from "./isOffline";

/** Looks up a repo's clones by its origin, asking each connected node whose clone is not already known. */
export function useOriginClones(
	origin: string | undefined,
	nodes: NodesState | null,
	names: string[],
) {
	const repoSelection = useRepoSelectionContext();
	const askable = nodes && origin && !origin.startsWith("local:");
	return useNodeClones(
		(origin && repoWithOrigin(repoSelection, origin)) ?? "",
		askable ? names.filter((name) => !isOffline(nodes, name)) : [],
		origin,
	);
}
