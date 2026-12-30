import type { HarnessKind } from "../../../../../../../../../../shared/harnesses";
import type { NewSessionDetails } from "../../../../../../../../shared/newSessionDetailsSchema";
import { useNodeHarnesses } from "./useNewSessionHarness/useNodeHarnesses";

export type NewSessionHarness = {
	/** The harnesses that can run the session type on the node; empty until the node has answered. */
	harnesses: HarnessKind[];
	selected: HarnessKind;
	pick: (harness: HarnessKind) => void;
};

/** Which harness a `new-session` preview starts on; undefined when the CLI or daemon behind it would ignore the choice. */
export function useNewSessionHarness(
	newSession: NewSessionDetails | undefined,
	node: string | undefined,
	picked: HarnessKind | undefined,
	pick: (harness: HarnessKind) => void,
): NewSessionHarness | undefined {
	const planned = newSession?.harness;
	const harnesses = useNodeHarnesses(
		node,
		newSession?.harness && newSession.type,
	);
	if (!planned) return undefined;
	const wanted = picked ?? planned;
	const [first] = harnesses;
	return {
		harnesses,
		selected: first && !harnesses.includes(wanted) ? first : wanted,
		pick,
	};
}
