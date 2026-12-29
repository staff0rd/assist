import type { RelayedAsk } from "../extension/browserLink/types";
import { inWebSession } from "../sessions/shared/inWebSession";
import { inDeferredRun } from "./inDeferredRun";

/** Prints what the user is being asked, and where. */
export function sayWaiting(wants: string, ask: RelayedAsk | undefined): void {
	// why: a deferred run's output reaches the agent only after the user has answered
	if (inDeferredRun()) return;
	const places = ask?.signin
		? "the request is in the session's preview pane"
		: "the request is in the session's preview pane and in Firefox";
	const where = ask && inWebSession() ? places : "the prompt is in Firefox";
	console.error(`Waiting for the user to let assist ${wants}: ${where}`);
}
