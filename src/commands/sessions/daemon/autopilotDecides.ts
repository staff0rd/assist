import type { Session } from "./createSession";

/** Whether autopilot answers for this session: it belongs to a run and its yolo is not off. An unset yolo counts as on, whatever the repo's `sessions.yolo` says. */
export function autopilotDecides(
	session: Pick<Session, "autopilot" | "yolo">,
): boolean {
	return !!session.autopilot && session.yolo !== false;
}
