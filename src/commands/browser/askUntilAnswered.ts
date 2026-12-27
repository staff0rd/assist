import { randomUUID } from "node:crypto";
import { ANSWER_PROMPT_PATH } from "../extension/browserLink/types";
import { requestPreviewDecision } from "../sessions/shared/requestPreviewDecision";
import { inDeferredRun } from "./inDeferredRun";
import { paneAnswer } from "./paneAnswer";
import { type PanePrompt, paneRequestDetails } from "./paneRequestDetails";
import { paneRequestTitle } from "./paneRequestTitle";
import { postToPrompt } from "./postToPrompt";

/** Asks in the session's preview pane, again if an answer was not taken, until the prompt closes. */
export async function askUntilAnswered(
	server: string,
	sessionId: string,
	prompt: PanePrompt,
	signal: AbortSignal,
	onSessionClosed: (reason: string) => void,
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
			// why: a deferred command is known by its request, which puts its tab back in place after a daemon restart
			{ signal, previewKey: inDeferredRun() ? prompt.id : requestId },
		);
		const answer = paneAnswer(outcome);
		if (!answer) return;
		if (answer === "close" && typeof outcome === "object") {
			const reason = "reason" in outcome ? outcome.reason : undefined;
			if (reason) onSessionClosed(reason);
		}
		const body = { id: prompt.id, answer };
		const taken = await postToPrompt(server, ANSWER_PROMPT_PATH, body);
		if (taken.ok) return;
		// why: the permission can be taken away while the pane is open, and then only Firefox can allow it
		if (answer === "allow") details.allowIn = "firefox";
	}
}
