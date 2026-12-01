import type { Session } from "./createSession";
import { sessionYolo } from "./sessionYolo";

const yoloToggleCommands = new Set(["draft", "bug", "refine"]);

/** The effective yolo state for sessions that offer the Yolo toggle; others skip the config read. */
export function toSessionYolo(session: Session): boolean | undefined {
	const command =
		session.commandType === "assist" ? session.assistArgs?.[0] : undefined;
	if (!command || !yoloToggleCommands.has(command)) return undefined;
	return sessionYolo(session);
}
