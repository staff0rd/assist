import type { HarnessKind } from "../../shared/harnesses";
import { harnessKinds } from "../../shared/harnessKinds";
import { isHarnessKind } from "../../shared/isHarnessKind";
import { loadMergedRawConfig } from "../../shared/loadConfigFrom";
import { resolveDialogHarnesses } from "../sessions/web/newSessionDefaults/resolveDialogHarnesses";

type PromptLaunch = { harness: HarnessKind; model?: string };

/** The harness and model for a prompt session, defaulting from the target repo's config as the New Session dialog does. */
export function resolvePromptLaunch(
	cwd: string,
	harness: string | undefined,
	model: string | false | undefined,
): PromptLaunch {
	if (harness !== undefined && !isHarnessKind(harness))
		throw new Error(
			`Unknown harness "${harness}"; use one of ${harnessKinds.join(", ")}`,
		);
	const defaults = resolveDialogHarnesses(loadMergedRawConfig(cwd));
	if ("error" in defaults)
		throw new Error(`Invalid config ${defaults.error} for ${cwd}`);
	const defaultHarness = defaults.harnesses.prompt;
	const chosen = harness ?? defaultHarness;
	if (model === false) return { harness: chosen };
	const defaultModel =
		chosen === defaultHarness ? defaults.models.prompt : undefined;
	return { harness: chosen, model: model || defaultModel };
}
