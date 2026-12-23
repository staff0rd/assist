import { slackSendApprovals } from "../slack/slackSendApprovals";
import { webSessionId } from "../slack/webSessionId";
import type { HookDecision } from "./resolvePermission";

export function decideSlackSend(text: string): HookDecision | undefined {
	const sessionId = webSessionId();
	if (!sessionId)
		return {
			permissionDecision: "ask",
			permissionDecisionReason:
				"Check the message text and destination: nothing is sent to Slack without your approval.",
		};
	if (slackSendApprovals(sessionId).consume(text)) return undefined;
	return {
		permissionDecision: "deny",
		permissionDecisionReason:
			"The user has not approved this exact Slack message in this session. Preview it with `assist slack post` (--body for one message, --parts for a thread), then send the approved file's contents verbatim. Each approval covers one send, so sending again, including after a failed send, needs a new preview.",
	};
}
