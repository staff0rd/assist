import type { PrPreview } from "../shared/SessionInfoBase";
import type { Session } from "./createSession";
import { autopilotDecides } from "./autopilotDecides";
import { autopilotDecision } from "./autopilotDecision";
import { daemonLog } from "./daemonLog";
import { decidePrPreview } from "./decidePrPreview";

export function autopilotAnswerPreview(
	sessions: Map<string, Session>,
	notify: () => void,
	session: Session,
	preview: PrPreview,
): boolean {
	if (!autopilotDecides(session)) return false;
	const decision = autopilotDecision(preview);
	if (!decision) return false;
	daemonLog(
		`pr-preview autopilot answer: id=${session.id} requestId=${preview.requestId} kind=${preview.kind} autostart=${decision.autostart === true} answers=${JSON.stringify(decision.answers ?? {})}`,
	);
	decidePrPreview(sessions, notify, {
		sessionId: session.id,
		requestId: preview.requestId,
		decision: "approve",
		...decision,
		...(decision.autostart && { startYolo: session.yolo }),
		autopilot: true,
	});
	return true;
}
