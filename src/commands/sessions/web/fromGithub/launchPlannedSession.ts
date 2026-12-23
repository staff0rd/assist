import {
	type GithubAssistMode,
	githubAssistModes,
} from "../../../../shared/githubAssistModes";
import { resolvePromptLaunch } from "../../../launchInRepo/resolvePromptLaunch";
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
				resolvePromptLaunch(plan.cwd),
			);
}
