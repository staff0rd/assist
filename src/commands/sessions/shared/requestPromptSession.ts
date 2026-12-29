import type { HarnessKind } from "../../../shared/harnesses";
import { launchOrigin } from "./launchOrigin";
import { requestSession } from "./requestSession";

export function requestPromptSession(
	prompt: string,
	cwd: string,
	options: {
		inPlace?: boolean;
		launchedFrom?: string;
		/** Required so the caller names it from the target repo's config, not the calling process's. */
		harness: HarnessKind;
		model?: string;
		branch?: string;
		auto?: boolean;
		inheritAutopilot?: boolean;
		/** Set either way, it overrides the repo's `sessions.yolo` config. */
		yolo?: boolean;
		/** The linked node to start on; `cwd` is then a path on that node. */
		node?: string;
	},
): Promise<string> {
	const parentId = process.env.ASSIST_SESSION_ID;
	return requestSession({
		type: "create",
		prompt,
		cwd,
		harness: options.harness,
		...(options.model && { model: options.model }),
		...(options.branch && { branch: options.branch }),
		...(options.auto && { auto: true }),
		...(options.yolo !== undefined && { yolo: options.yolo }),
		...(options.inheritAutopilot && parentId && { autopilotFrom: parentId }),
		inPlace: options.inPlace === true,
		...launchOrigin(options.node, options.launchedFrom ?? parentId),
	});
}
