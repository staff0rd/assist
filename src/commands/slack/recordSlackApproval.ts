import {
	type SlackSendApproval,
	slackSendApprovals,
} from "./slackSendApprovals";
import { webSessionId } from "./webSessionId";

export function recordSlackApproval(approvals: SlackSendApproval[]): void {
	const sessionId = webSessionId();
	if (sessionId) slackSendApprovals(sessionId).record(approvals);
}
