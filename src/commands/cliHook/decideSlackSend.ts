import {
	type SlackSend,
	slackSendApprovals,
} from "../slack/slackSendApprovals";
import { webSessionId } from "../slack/webSessionId";
import type { HookDecision } from "./resolvePermission";

export function decideSlackSend(send: SlackSend): HookDecision | undefined {
	const sessionId = webSessionId();
	if (!sessionId)
		return {
			permissionDecision: "ask",
			permissionDecisionReason:
				"Check the message text and destination: nothing is sent to Slack without your approval.",
		};
	if (slackSendApprovals(sessionId).consume(send)) return undefined;
	return {
		permissionDecision: "deny",
		permissionDecisionReason:
			"The user has not approved this exact Slack message for this destination in this session: the text, channel_id, thread_ts and reply_broadcast must all match the approval. If it was approved, resend it as approved. Otherwise preview it with `assist slack post` (--channel-id for the channel, --thread for a reply, --body for one message, --parts for a thread), then send the approved file's contents verbatim. Each approval covers one send, so sending again, including after a failed send, needs a new preview.",
	};
}
