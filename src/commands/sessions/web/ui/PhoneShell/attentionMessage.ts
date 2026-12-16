import { sessionDecisionPreviews } from "../../../shared/sessionDecisionPreviews";
import { sessionOpenPreviews } from "../../../shared/sessionOpenPreviews";
import type { SessionInfo } from "../types";

export function attentionMessage(session: SessionInfo): string | undefined {
	if (session.status === "error") return session.error;
	const preview =
		sessionDecisionPreviews(session)[0] ?? sessionOpenPreviews(session)[0];
	return preview?.title ?? session.lastAssistantMessage;
}
