import type { HarnessKind } from "../../shared/harnesses";
import { harnessKinds } from "../../shared/harnessKinds";
import { isHarnessKind } from "../../shared/isHarnessKind";
import { loadMergedRawConfig } from "../../shared/loadConfigFrom";
import { resolveDialogHarnesses } from "../sessions/web/newSessionDefaults/resolveDialogHarnesses";
import type { HandoffMode } from "./HandoffMode";

type ResolvedLaunch = { harness: HarnessKind; model?: string };

/** The harness and model for a session of this type, defaulting from the target repo's config as the New Session dialog does. */
export function resolveHandoffLaunch(
	mode: HandoffMode,
	cwd: string,
	harness?: string,
	model?: string | false,
): ResolvedLaunch {
	if (harness !== undefined && !isHarnessKind(harness))
		throw new Error(
			`Unknown harness "${harness}"; use one of ${harnessKinds.join(", ")}`,
		);
	const defaults = resolveDialogHarnesses(loadMergedRawConfig(cwd));
	if ("error" in defaults)
		throw new Error(`Invalid config ${defaults.error} for ${cwd}`);
	const defaultHarness = defaults.harnesses[mode];
	const chosen = harness ?? defaultHarness;
	if (model === false) return { harness: chosen };
	const defaultModel =
		chosen === defaultHarness ? defaults.models[mode] : undefined;
	return { harness: chosen, model: model || defaultModel };
}
