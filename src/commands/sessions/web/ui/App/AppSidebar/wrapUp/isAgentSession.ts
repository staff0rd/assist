import type { SessionInfo } from "../../../types";

export function isAgentSession(session: SessionInfo): boolean {
	return session.commandType !== "run" && !session.server;
}
