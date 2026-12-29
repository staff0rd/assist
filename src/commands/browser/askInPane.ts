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
	isLatest?: () => boolean,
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
		isLatest,
	).catch((error: Error) => {
		if (answered.signal.aborted) return;
		// why: without a pane the prompt can still be answered in Firefox, except a sign-in
		if (!inDeferredRun() && !prompt.ask.signin) return;
		const ended = error.message.startsWith("No live session");
		// why: the restarted daemon runs the command again, and that run takes the request over
		if (!ended && inDeferredRun()) return process.exit(1);
		onSessionClosed(
			ended ? "the session ended" : "the preview pane could not be opened",
		);
		const body = { id: prompt.id, answer: "close" };
		void postToPrompt(server, ANSWER_PROMPT_PATH, body);
	});
	return () => answered.abort();
}
