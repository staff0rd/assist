import type { Session } from "./createSession";
import { yoloEnabled } from "./yoloEnabled";

/** Whether a session runs yolo: its explicit flag (true or false) wins over its repo's `sessions.yolo` config. */
export function sessionYolo(session: Pick<Session, "yolo" | "cwd">): boolean {
	return session.yolo ?? yoloEnabled(session.cwd);
}
