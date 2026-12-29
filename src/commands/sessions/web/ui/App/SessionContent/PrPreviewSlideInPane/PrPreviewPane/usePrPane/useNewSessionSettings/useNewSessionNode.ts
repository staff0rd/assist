import { splitNodeSessionId } from "../../../../../../../../daemon/links/splitNodeSessionId";
import type { NewSessionDetails } from "../../../../../../../../shared/newSessionDetailsSchema";
import type { PreviewStartTarget } from "../../../../../../../../shared/PreviewDecision";
import type { PinnedNode } from "../../../../../../pinnedNodeState";
import type { NodesState } from "../../../../../../types";
import { useNodeSelectionContext } from "../../../../../../useNodeSelectionContext";
import type { StartNodeOption } from "../../PrPreviewFooter/PrPreviewActions/PrPreviewApproveButtons/useStartNodeChoice";
import type { BranchCheck } from "./useBranchCheck";
import { pickableSessionNode } from "./useNewSessionNode/pickableSessionNode";
import { pinnedSessionNode } from "./useNewSessionNode/pinnedSessionNode";
import { startNodeOption } from "./useNewSessionNode/startNodeOption";
import { useOriginClones } from "./useNewSessionNode/useOriginClones";

export type NewSessionNode = {
	nodes: NodesState;
	options: StartNodeOption[];
	selected: string;
	/** Set only when another node than the asking session's is selected. */
	startOn?: PreviewStartTarget | undefined;
	pin?: PinnedNode | undefined;
	/** Set only when another node than the asking session's is selected and the session names a branch. */
	branchCheck?: BranchCheck | undefined;
	pick: (node: string) => void;
};

/** Which node a `new-session` preview starts on; undefined when there is nothing to choose or show. */
export function useNewSessionNode(
	newSession: NewSessionDetails | undefined,
	sessionId: string | undefined,
	picked: PreviewStartTarget | undefined,
	onPick: (startOn: PreviewStartTarget | undefined) => void,
): NewSessionNode | undefined {
	const { nodes, names, visible } = useNodeSelectionContext();
	const asking = splitNodeSessionId(sessionId ?? "")?.node ?? nodes?.local;
	const origin = newSession?.origin;
	const pinned = newSession?.pin;
	const others = (pinned ? [pinned] : names).filter((name) => name !== asking);
	const cloneOf = useOriginClones(origin, nodes, others);
	if (!nodes || !origin || !asking) return undefined;

	if (pinned)
		return pinnedSessionNode(
			nodes,
			pinned,
			pinned === asking ? undefined : cloneOf(pinned),
		);
	if (!visible) return undefined;
	const options = names.map((name) =>
		name === asking
			? { name }
			: startNodeOption(nodes, name, cloneOf(name), picked),
	);
	return pickableSessionNode(nodes, options, asking, picked?.node, onPick);
}
