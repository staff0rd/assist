import {
	type GithubAssistMode,
	githubAssistModes,
} from "../../../../shared/githubAssistModes";
import { resolveHandoffLaunch } from "../../../launchInRepo/resolveHandoffLaunch";
import { requestAssistSession } from "../../shared/requestAssistSession";
import { requestPromptSession } from "../../shared/requestPromptSession";

export async function launchPlannedSession(plan: {
	cwd: string;
	prompt: string;
	mode?: GithubAssistMode;
}): Promise<string> {
	return plan.mode
		? requestAssistSession(
				[...githubAssistModes[plan.mode], plan.prompt],
				plan.cwd,
			)
		: requestPromptSession(
				plan.prompt,
				plan.cwd,
				resolveHandoffLaunch("prompt", plan.cwd),
			);
}
