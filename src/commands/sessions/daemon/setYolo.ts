import type { Session } from "./createSession";
import { daemonLog } from "./daemonLog";

export function setYolo(
	sessions: Map<string, Session>,
	id: string,
	enabled: boolean,
): boolean {
	const s = sessions.get(id);
	if (!s) return false;
	s.yolo = enabled;
	s.yoloSwitchedOff = enabled ? undefined : true;
	daemonLog(`session ${id} yolo ${enabled ? "on" : "off"}`);
	return true;
}
