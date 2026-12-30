import type { HarnessKind } from "../../shared/harnesses";
import type { HandoffRequest, planHandoffHarness } from "./planHandoffHarness";

function modelArgs(model: string | false | undefined): string[] {
	if (model === false) return ["--no-model"];
	return model ? ["--model", model] : [];
}

/** The harness and model flags for a draft or bug session: the agent's own unless a harness was approved. */
export function handoffLaunchArgs(
	{ harness, model }: HandoffRequest,
	{ launchOn }: ReturnType<typeof planHandoffHarness>,
	approved: HarnessKind | undefined,
): string[] {
	if (!approved)
		return [...(harness ? ["--harness", harness] : []), ...modelArgs(model)];
	// why: names both, as the session may run on a node whose own config has other defaults
	const launch = launchOn(approved);
	return ["--harness", launch.harness, ...modelArgs(launch.model ?? false)];
}
