import type { PrPreview } from "../shared/SessionInfoBase";
import { autopilotDecides } from "./autopilotDecides";
import type { Session } from "./createSession";

/** The preview, with a hand-off's Yolo switch opening off when yolo is off in this autopilot session, so approving it untouched does not hand decisions back to autopilot. */
export function openHandoffYoloOff(
	session: Pick<Session, "autopilot" | "yolo">,
	preview: PrPreview,
): PrPreview {
	if (!session.autopilot || autopilotDecides(session)) return preview;
	if (!preview.newSession?.yolo) return preview;
	return { ...preview, newSession: { ...preview.newSession, yolo: false } };
}
