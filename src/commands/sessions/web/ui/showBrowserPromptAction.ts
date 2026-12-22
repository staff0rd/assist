import { browserPromptReplies } from "./useSessionSocket/browserPromptReplies";
import type { ShowBrowserPrompt } from "./useShowBrowserPrompt";

export const RAISE_FAILED =
	"Could not bring Firefox forward. Switch to it to answer the prompt.";

export function showBrowserPromptAction(
	send: (msg: object) => boolean,
	setError: (error: string) => void,
): ShowBrowserPrompt {
	return async (sessionId) => {
		const { requestId, reply } = browserPromptReplies.await();
		if (!send({ type: "show-browser-prompt", sessionId, requestId }))
			browserPromptReplies.settle(requestId, {
				ok: false,
				reason: "not connected",
			});
		const result = await reply;
		if (result.ok) return;
		console.warn(`browser prompt not shown: ${result.reason}`);
		setError(RAISE_FAILED);
	};
}
