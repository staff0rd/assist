import { ANSWER_PROMPT_PATH } from "../extension/browserLink/types";
import { askUntilAnswered } from "./askUntilAnswered";
import { inDeferredRun } from "./inDeferredRun";
import type { PanePrompt } from "./paneRequestDetails";
import { postToPrompt } from "./postToPrompt";

/** Opens a Firefox prompt in the session's preview pane too; returns a function that closes it there. */
export function askInPane(
	server: string,
	prompt: PanePrompt,
	onSessionClosed: (reason: string) => void = () => {},
): () => void {
	const sessionId = process.env.ASSIST_SESSION_ID;
	if (!sessionId) return () => {};
	const answered = new AbortController();
	askUntilAnswered(
		server,
		sessionId,
		prompt,
		answered.signal,
		onSessionClosed,
	).catch((error: Error) => {
		// why: without a pane the prompt can still be answered in Firefox
		if (answered.signal.aborted || !inDeferredRun()) return;
		// why: the restarted daemon runs the command again, and that run takes the request over
		if (!error.message.startsWith("No live session")) return process.exit(1);
		onSessionClosed("the session ended");
		const body = { id: prompt.id, answer: "close" };
		void postToPrompt(server, ANSWER_PROMPT_PATH, body);
	});
	return () => answered.abort();
}
