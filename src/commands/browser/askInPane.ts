import { randomUUID } from "node:crypto";
import { ANSWER_PROMPT_PATH } from "../extension/browserLink/types";
import { requestPreviewDecision } from "../sessions/shared/requestPreviewDecision";
import { paneAnswer } from "./paneAnswer";
import { type PanePrompt, paneRequestDetails } from "./paneRequestDetails";
import { paneRequestTitle } from "./paneRequestTitle";
import { postToPrompt } from "./postToPrompt";

async function askUntilAnswered(
	server: string,
	sessionId: string,
	prompt: PanePrompt,
	signal: AbortSignal,
): Promise<void> {
	const details = paneRequestDetails(prompt);
	while (!signal.aborted) {
		const requestId = randomUUID();
		const outcome = await requestPreviewDecision(
			{
				sessionId,
				requestId,
				kind: "browser-request",
				title: paneRequestTitle(prompt),
				body: JSON.stringify(details),
				prNumber: null,
			},
			{ signal, previewKey: requestId },
		);
		const answer = paneAnswer(outcome);
		if (!answer) return;
		const body = { id: prompt.id, answer };
		const taken = await postToPrompt(server, ANSWER_PROMPT_PATH, body);
		if (taken.ok) return;
		// why: the permission can be taken away while the pane is open, and then only Firefox can allow it
		if (answer === "allow") details.allowIn = "firefox";
	}
}

/** Opens a Firefox prompt in the session's preview pane too; returns a function that closes it there. */
export function askInPane(server: string, prompt: PanePrompt): () => void {
	const sessionId = process.env.ASSIST_SESSION_ID;
	if (!sessionId) return () => {};
	const answered = new AbortController();
	// why: without a pane the prompt can still be answered in Firefox
	askUntilAnswered(server, sessionId, prompt, answered.signal).catch(() => {});
	return () => answered.abort();
}
