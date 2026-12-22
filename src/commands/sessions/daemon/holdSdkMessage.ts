import { unwrapBracketedPaste } from "../shared/pasteAndSubmit/bracketedPaste";
import { daemonLog } from "./daemonLog";
import type { Session } from "./types";

/** Queues a composer message for a driven session whose process has not started, returning whether the input was handled. */
export function holdSdkMessage(session: Session, data: string): boolean {
	if (session.pty || !session.pendingStart || !session.drivenStart)
		return false;
	const text = unwrapBracketedPaste(data);
	if (text === undefined) return true;
	session.pendingPrompts = [...(session.pendingPrompts ?? []), text];
	daemonLog(`session ${session.id} sdk message held until the session starts`);
	return true;
}
