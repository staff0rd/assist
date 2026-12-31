import { randomUUID } from "node:crypto";
import { ANSWER_PROMPT_PATH } from "../extension/browserLink/types";
import { requestPreviewDecision } from "../sessions/shared/requestPreviewDecision";
import { inDeferredRun } from "./inDeferredRun";
import { paneAnswer } from "./paneAnswer";
import { type PanePrompt, paneRequestDetails } from "./paneRequestDetails";
import { paneRequestTitle } from "./paneRequestTitle";
import { postToPrompt } from "./postToPrompt";
import { resumedRequest } from "./resumedRequest";

/** Asks in the session's preview pane, again if an answer was not taken, until the prompt closes or a later step of it takes over. */
export async function askUntilAnswered(
	server: string,
	sessionId: string,
	prompt: PanePrompt,
	signal: AbortSignal,
	onSessionClosed: (reason: string) => void,
	isLatest: () => boolean = () => true,
): Promise<void> {
	const details = paneRequestDetails(prompt);
	const keepsPlace = inDeferredRun() || !!prompt.ask.signin;
	const placeKey = resumedRequest.commandId() ?? prompt.id;
	while (!signal.aborted && isLatest()) {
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
			// why: a deferred command is known by its first request, which ties its later prompts to it too and puts its tab back in place after a daemon restart, and a sign-in's next step in place of the last
			{ signal, previewKey: keepsPlace ? placeKey : requestId, quiet: true },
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
