import type { PreviewStartTarget } from "../../../../../../../../../shared/PreviewDecision";
import type { NodesState } from "../../../../../../../types";
import type { StartNodeOption } from "../../../PrPreviewFooter/PrPreviewActions/PrPreviewApproveButtons/useStartNodeChoice";
import type { NewSessionNode } from "../useNewSessionNode";

/** The picked node while it can be started on, else the asking session's. */
export function pickableSessionNode(
	nodes: NodesState,
	options: StartNodeOption[],
	asking: string,
	picked: string | undefined,
	onPick: (startOn: PreviewStartTarget | undefined) => void,
): NewSessionNode {
	const targetOn = (node: string | undefined) => {
		const cwd = options.find(({ name }) => name === node)?.cwd;
		return node && cwd ? { node, cwd } : undefined;
	};
	const startOn = targetOn(picked);
	return {
		nodes,
		options,
		selected: startOn?.node ?? asking,
		startOn,
		pick: (node) => onPick(targetOn(node)),
	};
}
