import { promptSessionType } from "../shared/promptSessionType";
import { autopilotDecides } from "./autopilotDecides";
import type { Session } from "./createSession";
import { isBacklogRunSession, isRunPhaseSession } from "./isBacklogRunSession";
import { sessionYolo } from "./sessionYolo";

const yoloToggleCommands = new Set(["draft", "bug", "refine"]);

function isPlainPromptSession(session: Session): boolean {
	return (
		session.commandType === "claude" &&
		!session.design &&
		promptSessionType(session.initialPrompt) === undefined
	);
}

function offersYoloToggle(session: Session): boolean {
	if (isBacklogRunSession(session) || isRunPhaseSession(session)) return true;
	if (isPlainPromptSession(session)) return true;
	const command =
		session.commandType === "assist" ? session.assistArgs?.[0] : undefined;
	return command !== undefined && yoloToggleCommands.has(command);
}

/** The effective yolo state for sessions that offer the Yolo toggle; others skip the config read. An autopilot session always reports whether autopilot answers for it. */
export function toSessionYolo(session: Session): boolean | undefined {
	if (session.autopilot) return autopilotDecides(session);
	return offersYoloToggle(session) ? sessionYolo(session) : undefined;
}
