import type { PrPreview } from "../shared/SessionInfoBase";
import type { Session } from "./createSession";

/** The preview, with a hand-off's Yolo switch opening off when the user switched yolo off in this autopilot session, so approving it untouched does not hand decisions back to autopilot. */
export function openHandoffYoloOff(
	session: Pick<Session, "autopilot" | "yoloSwitchedOff">,
	preview: PrPreview,
): PrPreview {
	if (!session.autopilot || !session.yoloSwitchedOff) return preview;
	if (!preview.newSession?.yolo) return preview;
	return { ...preview, newSession: { ...preview.newSession, yolo: false } };
}
