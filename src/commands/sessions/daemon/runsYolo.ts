import { autopilotDecides } from "./autopilotDecides";
import type { Session } from "./createSession";
import { sessionYolo } from "./sessionYolo";

/** Whether anything answers for the user in this session: the toggle, its repo's `sessions.yolo` config, or autopilot's default for its own sessions. */
export function runsYolo(
	session: Pick<Session, "autopilot" | "yolo" | "cwd">,
): boolean {
	return autopilotDecides(session) || sessionYolo(session);
}
