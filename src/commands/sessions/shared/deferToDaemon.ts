import { capturedStdin } from "./capturedStdin";
import { pendingPreviewMessage } from "./pendingPreviewMessage";
import { previewCommandKey } from "./previewCommandKey";
import { replacedPreviewMessage } from "./replacedPreviewMessage";
import { runningCommandMessage } from "./runningCommandMessage";
import { sendDeferCommand } from "./sendDeferCommand";

/* why: a Claude (SDK) or daemon-hosted terminal session takes the decision as
 * its next user turn, so the daemon blocks on the preview in place of this
 * process and the agent ends its turn instead of waiting on a background task. */
export async function deferToDaemon(
	stdin: string | undefined = capturedStdin.text,
): Promise<boolean> {
	const reply = await sendDeferCommand({
		previewKey: previewCommandKey.value,
		stdin,
	});
	if (reply?.pendingPreview !== undefined) {
		console.error(pendingPreviewMessage(reply.pendingPreview));
		process.exit(1);
	}
	if (reply?.runningCommand !== undefined) {
		console.error(runningCommandMessage(reply.runningCommand));
		process.exit(1);
	}
	if (!reply?.accepted) return false;
	if (reply.replacedPreview !== undefined)
		console.log(replacedPreviewMessage(reply.replacedPreview));
	console.log(
		"The preview is open in the session's web preview pane. End your turn now and do nothing else: the user's decision will arrive as your next message.",
	);
	return true;
}
