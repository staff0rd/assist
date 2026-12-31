import type { PrPreview } from "../shared/SessionInfoBase";
import { autopilotScheduler } from "./autopilot/autopilotScheduler";
import { autopilotAnswerPreview } from "./autopilotAnswerPreview";
import { autopilotDecides } from "./autopilotDecides";
import type { Session } from "./createSession";
import { yoloAnswerPreview } from "./yoloAnswerPreview";
import { yoloApprovePreview } from "./yoloApprovePreview";

export function autoDecidePreview(
	sessions: Map<string, Session>,
	notify: () => void,
	session: Session,
	preview: PrPreview,
): boolean {
	const decided =
		autopilotAnswerPreview(sessions, notify, session, preview) ||
		yoloAnswerPreview(sessions, notify, session, preview) ||
		yoloApprovePreview(sessions, notify, session, preview);
	if (!decided && autopilotDecides(session) && preview.kind !== "show")
		autopilotScheduler.reportFailure(session.id, {
			reason: `a ${preview.kind ?? "pr"} preview autopilot cannot answer is waiting for you`,
		});
	return decided;
}
