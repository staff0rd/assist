import type { HarnessKind } from "../../../../../../../../../../shared/harnesses";
import type { NewSessionDetails } from "../../../../../../../../shared/newSessionDetailsSchema";
import { useNodeSelectionContext } from "../../../../../../useNodeSelectionContext";
import { useNodeHarnesses } from "./useNewSessionHarness/useNodeHarnesses";

export type NewSessionHarness = {
	/** The harnesses that can run the session type on the node; empty until the node has answered. */
	harnesses: HarnessKind[];
	selected: HarnessKind;
	/** The wanted harness, set only when the node cannot run it and `selected` runs instead. */
	missing?: { harness: HarnessKind; node: string } | undefined;
	pick: (harness: HarnessKind) => void;
};

/** Which harness a `new-session` preview starts on; undefined when the CLI or daemon behind it would ignore the choice. */
export function useNewSessionHarness(
	newSession: NewSessionDetails | undefined,
	node: string | undefined,
	picked: HarnessKind | undefined,
	pick: (harness: HarnessKind) => void,
): NewSessionHarness | undefined {
	const { nodes } = useNodeSelectionContext();
	const planned = newSession?.harness;
	const harnesses = useNodeHarnesses(
		node,
		newSession?.harness && newSession.type,
	);
	if (!planned) return undefined;
	const wanted = picked ?? planned;
	const [first] = harnesses;
	if (!first || harnesses.includes(wanted))
		return { harnesses, selected: wanted, pick };
	return {
		harnesses,
		selected: first,
		missing: { harness: wanted, node: node ?? nodes?.local ?? "this node" },
		pick,
	};
}
