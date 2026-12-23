import type { PrPreview } from "../shared/SessionInfoBase";
import type { Session } from "./createSession";
import { daemonLog } from "./daemonLog";
import { decidePrPreview } from "./decidePrPreview";

export function autoApprovePreview(
	sessions: Map<string, Session>,
	notify: () => void,
	session: Session,
	preview: PrPreview,
): boolean {
	if (!session.autoApprove || !preview.canStart) return false;
	daemonLog(
		`pr-preview auto-approve: id=${session.id} requestId=${preview.requestId} (approving with autostart)`,
	);
	decidePrPreview(sessions, notify, {
		sessionId: session.id,
		requestId: preview.requestId,
		decision: "approve",
		autostart: true,
		startYolo: session.yolo,
	});
	return true;
}
