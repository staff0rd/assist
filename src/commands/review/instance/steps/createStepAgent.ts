import { harnessAdapter } from "../../../../shared/harnessAdapters/harnessAdapter";
import { resolveOneShotHarness } from "../../../../shared/runOneShotPrompt";
import type { StepAgent } from "./StepAgent";

export function createStepAgent(harness = resolveOneShotHarness()): StepAgent {
	const adapter = harnessAdapter(harness);
	if (!adapter.browserStepAgent)
		throw new Error(
			`assist review instance steps run on Claude or Codex; ${adapter.label} has no step driver.`,
		);
	return adapter.browserStepAgent;
}
