import type { PrPreview } from "../shared/SessionInfoBase";
import { daemonLog } from "./daemonLog";
import { highLevelReviewHead } from "./highLevelReviewHead";
import type { Session } from "./types";

export function recordHighLevelHead(
	session: Session,
	preview: PrPreview,
): void {
	const head = highLevelReviewHead(preview);
	if (!head) return;
	session.highLevelReviewHead = head;
	daemonLog(`pr-preview high-level head: id=${session.id} head=${head}`);
}
