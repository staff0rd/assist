import { sessionOpenPreviews } from "../../../../../../../../shared/sessionOpenPreviews";
import type { SessionInfo } from "../../../../../../types";

export function hasPendingHighLevelReview(
	session: SessionInfo,
	prNumber: number,
): boolean {
	return sessionOpenPreviews(session).some(
		(p) => p.kind === "high-level-review" && p.prNumber === prNumber,
	);
}
