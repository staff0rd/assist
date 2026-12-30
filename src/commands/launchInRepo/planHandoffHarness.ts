import type { HarnessKind } from "../../shared/harnesses";
import type { HandoffMode } from "./HandoffMode";
import { resolveHandoffLaunch } from "./resolveHandoffLaunch";

export type HandoffRequest = {
	mode: HandoffMode;
	cwd: string;
	harness?: string;
	model?: string | false;
	branch?: string;
};

/** What the flags and the target repo's config start on, and the same for an approved harness, which keeps the model only when it is unchanged. */
export function planHandoffHarness({
	mode,
	cwd,
	harness,
	model,
}: HandoffRequest) {
	const planned = resolveHandoffLaunch(mode, cwd, harness, model);
	return {
		harness: planned.harness,
		launchOn: (approved: HarnessKind | undefined) =>
			!approved || approved === planned.harness
				? planned
				: resolveHandoffLaunch(mode, cwd, approved, model ? undefined : model),
	};
}
