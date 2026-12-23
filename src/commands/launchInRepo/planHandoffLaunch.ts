import {
	type GithubAssistMode,
	githubAssistModes,
} from "../../shared/githubAssistModes";
import { promptArgs } from "../../shared/promptArgs";
import { requestAssistSession } from "../sessions/shared/requestAssistSession";
import { requestPromptSession } from "../sessions/shared/requestPromptSession";
import { resolvePromptLaunch } from "./resolvePromptLaunch";

export type HandoffMode = GithubAssistMode | "prompt";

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
}: HandoffLaunch): (prompt: string) => Promise<string> {
	if (mode === "prompt") {
		const launch = resolvePromptLaunch(cwd, harness, model);
		return (prompt) =>
			requestPromptSession(prompt, cwd, {
				...launch,
				branch,
				auto: true,
				inheritAutopilot: true,
			});
	}
	return (prompt) =>
		requestAssistSession(
			[
				...githubAssistModes[mode],
				...(harness ? ["--harness", harness] : []),
				...modelArgs(model),
				...promptArgs(prompt),
			],
			cwd,
		);
}
