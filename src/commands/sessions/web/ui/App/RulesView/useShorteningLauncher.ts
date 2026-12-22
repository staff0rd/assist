import { sessionFeature } from "../../../../../../shared/harnessAdapters/harnessFeatures";
import type { AdvicePayload } from "../../../../../advise/AdvicePayload";
import type { SessionSocket } from "../../useSessionSocket";
import { useApiNode } from "../../useApiNode";
import { useHarnessCapabilities } from "../../useHarnessCapabilities";
import { halveRulesPanel } from "../useRulesPanel";
import { harnessChoices } from "../AppShell/AppOverlays/NewSessionLayer/NewSessionDialog/harnessChoices";
import { formatShorteningRequest } from "./formatShorteningRequest";

export type ShorteningLauncher = ((payload: AdvicePayload) => void) | undefined;

export function useShorteningLauncher(
	cwd: string,
	createHarnessSession: SessionSocket["createHarnessSession"],
): ShorteningLauncher {
	const node = useApiNode();
	const capabilities = useHarnessCapabilities(node);
	if (!cwd) return undefined;
	const harnesses = harnessChoices(capabilities, sessionFeature.id);
	const harness = harnesses.includes(capabilities.runHarness)
		? capabilities.runHarness
		: harnesses[0];
	return (payload) => {
		halveRulesPanel();
		createHarnessSession(
			harness,
			formatShorteningRequest(payload, { harness, path: cwd }),
			cwd,
			node,
			true,
		);
	};
}
