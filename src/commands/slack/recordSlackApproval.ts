import { slackSendApprovals } from "./slackSendApprovals";
import { webSessionId } from "./webSessionId";

export function recordSlackApproval(texts: string[]): void {
	const sessionId = webSessionId();
	if (sessionId) slackSendApprovals(sessionId).record(texts);
}
