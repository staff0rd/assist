import type { PrPreview } from "../shared/SessionInfoBase";
import type { Session } from "./createSession";
import { daemonLog } from "./daemonLog";
import { decidePrPreview } from "./decidePrPreview";
import { sessionYolo } from "./sessionYolo";

/** Approves a proposed backlog item or plan update in a yolo session. Auto start never approves; it only makes an approval start the run. */
export function yoloApprovePreview(
	sessions: Map<string, Session>,
	notify: () => void,
	session: Session,
	preview: PrPreview,
): boolean {
	if (!preview.canStart && !preview.docsApproval) return false;
	if (!sessionYolo(session)) return false;
	daemonLog(
		`pr-preview yolo approve: id=${session.id} requestId=${preview.requestId} autoStart=${session.autoApprove === true}`,
	);
	decidePrPreview(sessions, notify, {
		sessionId: session.id,
		requestId: preview.requestId,
		decision: "approve",
		yolo: true,
	});
	return true;
}
