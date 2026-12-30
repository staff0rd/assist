import type { CaptureSetupStep } from "../captureSetupStepSchema";
import { answerQuestion } from "./answerQuestion";
import type { CaptureHome } from "./createCaptureHome";
import { holdDaemonMessage } from "./holdDaemonMessage";
import { holdPreviewOpen } from "./holdPreviewOpen";
import { sessionIdFor } from "./sessionIdFor";

export async function openHandoffStep(
	capture: CaptureHome,
	step: CaptureSetupStep,
): Promise<boolean> {
	if ("newSession" in step) {
		const { session, prompt, ...newSession } = step.newSession;
		await holdPreviewOpen(capture, session, {
			kind: "new-session",
			title: "New session",
			body: prompt,
			prNumber: null,
			newSession: { yolo: false, ...newSession },
		});
	} else if ("slackReply" in step) {
		const { session, channel, thread, body, alsoToChannel } = step.slackReply;
		await holdPreviewOpen(capture, session, {
			kind: "slack-post",
			title: `Reply in ${channel} thread`,
			titleLink: { reference: "thread", url: thread },
			body,
			prNumber: null,
			alsoToChannel: alsoToChannel ?? false,
		});
	} else if ("browserPrompt" in step)
		await holdDaemonMessage(capture, {
			type: "browser-prompt",
			sessionId: sessionIdFor(capture, step.browserPrompt.session),
			wants: step.browserPrompt.wants,
		});
	else if ("answeredQuestion" in step)
		await answerQuestion(capture, step.answeredQuestion);
	else return false;
	return true;
}
