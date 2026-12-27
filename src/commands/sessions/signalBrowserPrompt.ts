import { holdDaemonSignal } from "./holdDaemonSignal";
import type { ShowPromptResult } from "./shared/ShowPromptResult";

export function signalBrowserPrompt(
	wants: string,
	raise: () => Promise<ShowPromptResult>,
	promptId?: string,
): () => void {
	return holdDaemonSignal(
		{
			type: "browser-prompt",
			wants,
			...(promptId !== undefined && { prompt: promptId }),
		},
		async (message, reply) => {
			if (message.type !== "raise-browser-prompt") return;
			reply({
				type: "browser-prompt-raised",
				requestId: message.requestId,
				...(await raise()),
			});
		},
	);
}
