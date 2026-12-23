import { randomUUID } from "node:crypto";
import { previewTitleLink } from "../prs/previewTitleLink";
import type { PreviewDecision } from "../sessions/shared/PreviewDecision";
import { awaitPreviewApproval } from "../sessions/shared/awaitPreviewApproval";
import type { SlackThreadRef } from "./parseSlackThreadRef";
import { webSessionId } from "./webSessionId";

type SlackPart = {
	index: number;
	total: number;
};

export type SlackTarget = {
	channel: string;
	thread?: SlackThreadRef;
	part?: SlackPart;
	alsoToChannel?: boolean;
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
	revise = "re-run this command to preview the revision",
): Promise<PreviewDecision | undefined> {
	const sessionId = webSessionId();
	if (!sessionId) return undefined;

	const { channel, thread, part, alsoToChannel } = target;
	const destination = slackDestination(channel, thread);
	return awaitPreviewApproval(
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
			alsoToChannel,
		},
		{
			rejectionAdvice: part
				? `Nothing was posted to ${channel} and no part of this thread was handed back. The previewed markdown for part ${part.index} of ${part.total} is at ${workingPath}: revise that file in place, then re-run the whole batch with it in place of part ${part.index}: parts already approved with unchanged bodies are skipped, so the preview resumes at the first unapproved or changed part.`
				: `Nothing was posted to ${channel}. The previewed markdown is at ${workingPath}: revise that file in place and ${revise}.`,
		},
	);
}
