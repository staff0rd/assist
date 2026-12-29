import {
	type GithubAssistMode,
	githubAssistModes,
} from "../../shared/githubAssistModes";
import { promptArgs } from "../../shared/promptArgs";
import { requestAssistSession } from "../sessions/shared/requestAssistSession";
import type { NewSessionSettings } from "../sessions/shared/newSessionSettingsSchema";
import { requestPromptSession } from "../sessions/shared/requestPromptSession";
import { resolvePromptLaunch } from "./resolvePromptLaunch";

export type HandoffMode = GithubAssistMode | "prompt";

/** The approved prompt, and the settings chosen in its preview; without them the session follows the target repo's config. */
export type ApprovedHandoff = {
	prompt: string;
	settings?: NewSessionSettings;
};

type HandoffLaunch = {
	mode: HandoffMode;
	cwd: string;
	harness?: string;
	model?: string | false;
	branch?: string;
};

function modelArgs(model: string | false | undefined): string[] {
	if (model === false) return ["--no-model"];
	return model ? ["--model", model] : [];
}

/** Checks the launch flags and returns the call that starts the session with the approved prompt. */
export function planHandoffLaunch({
	mode,
	cwd,
	harness,
	model,
	branch,
}: HandoffLaunch): (approved: ApprovedHandoff) => Promise<string> {
	if (mode === "prompt") {
		const launch = resolvePromptLaunch(cwd, harness, model);
		return ({ prompt, settings }) =>
			requestPromptSession(prompt, settings?.startOn?.cwd ?? cwd, {
				...launch,
				branch,
				auto: true,
				inheritAutopilot: true,
				yolo: settings?.yolo,
				node: settings?.startOn?.node,
			});
	}
	return ({ prompt, settings }) =>
		requestAssistSession(
			[
				...githubAssistModes[mode],
				...(harness ? ["--harness", harness] : []),
				...modelArgs(model),
				...promptArgs(prompt),
			],
			settings?.startOn?.cwd ?? cwd,
			{
				yolo: settings?.yolo,
				autoApprove: settings?.autoStart,
				node: settings?.startOn?.node,
			},
		);
}
