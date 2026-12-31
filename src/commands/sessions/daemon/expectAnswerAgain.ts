import { newestWaitingCommand } from "./newestWaitingCommand";
import type { Session } from "./types";

/* why: a browser command asks again when Firefox did not take the agent's
 * close, and the answer to that must be delivered. */
export function expectAnswerAgain(
	session: Session,
	previewKey: string | undefined,
): void {
	const waiting = newestWaitingCommand(session, previewKey);
	if (waiting) waiting.closedByAgent = undefined;
}
