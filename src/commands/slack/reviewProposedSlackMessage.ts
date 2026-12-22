import { randomUUID } from "node:crypto";
import { previewTitleLink } from "../prs/previewTitleLink";
import { awaitPreviewApproval } from "../sessions/shared/awaitPreviewApproval";
import type { SlackThreadRef } from "./parseSlackThreadRef";

type SlackPart = {
	index: number;
	total: number;
};

type SlackTarget = {
	channel: string;
	thread?: SlackThreadRef;
	part?: SlackPart;
};

function slackDestination(channel: string, thread?: SlackThreadRef): string {
	if (!thread) return `Post to ${channel}`;
	const reply = `Reply in ${channel} thread`;
	return thread.permalink ? reply : `${reply} ${thread.ts}`;
}

export async function reviewProposedSlackMessage(
	target: SlackTarget,
	body: string,
	workingPath: string,
): Promise<void> {
	const sessionId = process.env.ASSIST_SESSION_ID;
	if (process.env.ASSIST_SESSION !== "1" || !sessionId) return;

	const { channel, thread, part } = target;
	const destination = slackDestination(channel, thread);
	await awaitPreviewApproval(
		part
			? `Slack message ${part.index} of ${part.total}`
			: "Slack message preview",
		{
			sessionId,
			requestId: randomUUID(),
			title: part
				? `${destination} (${part.index}/${part.total})`
				: destination,
			titleLink: previewTitleLink("thread", thread?.permalink),
			body,
			prNumber: null,
			kind: "slack-post",
		},
		{
			rejectionAdvice: part
				? `Nothing was posted to ${channel} and no part of this thread was handed back. The previewed markdown for part ${part.index} of ${part.total} is at ${workingPath}: revise that file in place, then re-run the whole batch with it in place of part ${part.index}: parts already approved with unchanged bodies are skipped, so the preview resumes at the first unapproved or changed part.`
				: `Nothing was posted to ${channel}. The previewed markdown is at ${workingPath}: revise that file in place and re-run this command to preview the revision.`,
		},
	);
}
