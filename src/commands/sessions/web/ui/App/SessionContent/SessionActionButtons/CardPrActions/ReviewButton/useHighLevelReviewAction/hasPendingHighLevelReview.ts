import { sessionDecisionPreviews } from "../../../../../../../../shared/sessionDecisionPreviews";
import type { SessionInfo } from "../../../../../../types";

export function hasPendingHighLevelReview(
	session: SessionInfo,
	prNumber: number,
): boolean {
	return sessionDecisionPreviews(session).some(
		(p) => p.kind === "high-level-review" && p.prNumber === prNumber,
	);
}
