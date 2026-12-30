import type { Session } from "./createSession";

/** Whether autopilot answers for this session: it belongs to a run, and the user has not taken its decisions back by switching yolo off. */
export function autopilotDecides(
	session: Pick<Session, "autopilot" | "yoloSwitchedOff">,
): boolean {
	return !!session.autopilot && !session.yoloSwitchedOff;
}
