import { githubAssistModes } from "../../shared/githubAssistModes";
import type { HarnessKind } from "../../shared/harnesses";
import { promptArgs } from "../../shared/promptArgs";
import type { NewSessionSettings } from "../sessions/shared/newSessionSettingsSchema";
import { requestAssistSession } from "../sessions/shared/requestAssistSession";
import { requestPromptSession } from "../sessions/shared/requestPromptSession";
import { handoffLaunchArgs } from "./handoffLaunchArgs";
import { type HandoffRequest, planHandoffHarness } from "./planHandoffHarness";

/** The approved prompt, and the settings chosen in its preview; without them the session follows the target repo's config. */
export type ApprovedHandoff = {
	prompt: string;
	settings?: NewSessionSettings;
};

type HandoffPlan = {
	/** What the session starts on unless another harness is approved. */
	harness: HarnessKind;
	start: (approved: ApprovedHandoff) => Promise<string>;
};

/** Checks the launch flags and returns the harness they start on, with the call that starts the session as approved. */
export function planHandoffLaunch(request: HandoffRequest): HandoffPlan {
	const { mode, cwd, branch } = request;
	const plan = planHandoffHarness(request);
	const start: HandoffPlan["start"] = ({ prompt, settings }) => {
		const startCwd = settings?.startOn?.cwd ?? cwd;
		const chosen = { yolo: settings?.yolo, node: settings?.startOn?.node };
		if (mode === "prompt")
			return requestPromptSession(prompt, startCwd, {
				...plan.launchOn(settings?.harness),
				...chosen,
				branch,
				auto: true,
				inheritAutopilot: true,
			});
		return requestAssistSession(
			[
				...githubAssistModes[mode],
				...handoffLaunchArgs(request, plan, settings?.harness),
				...promptArgs(prompt),
			],
			startCwd,
			{ ...chosen, autoApprove: settings?.autoStart },
		);
	};
	return { harness: plan.harness, start };
}
