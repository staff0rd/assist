import type { AssistSendRequest } from "./isAssistSendMessage";
import type { AssistSendTarget } from "./popoverKind";
import { sendToAssist } from "./sendToAssist";

async function resolveTarget(target: AssistSendTarget): Promise<string> {
	return typeof target === "function" ? target() : target.link();
}

export function sendTargetToAssist(
	target: AssistSendTarget,
	request: AssistSendRequest,
): Promise<{ ok: boolean; message: string }> {
	return resolveTarget(target).then(
		(url) => sendToAssist({ url, ...request }),
		(error: unknown) => ({
			ok: false,
			message: error instanceof Error ? error.message : String(error),
		}),
	);
}
