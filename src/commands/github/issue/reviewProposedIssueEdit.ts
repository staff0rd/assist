import { randomUUID } from "node:crypto";
import { stageScreenshots } from "../../prs/stageScreenshots";
import { awaitPreviewApproval } from "../../sessions/shared/awaitPreviewApproval";
import type { PreviewAttachment } from "../../sessions/shared/PreviewAttachment";
import type { PreviewMetadata } from "../../sessions/shared/SessionInfoBase";

type IssueWorkingCopy = {
	path: string;
	save: (edited: string) => void;
};

type ReviewedIssueEdit = {
	body: string;
	screenshots: PreviewAttachment[];
};

export async function reviewProposedIssueEdit(
	title: string,
	body: { proposed: string; current: string },
	working: IssueWorkingCopy,
	screenshots: PreviewAttachment[] = [],
	metadata: PreviewMetadata[] = [],
): Promise<ReviewedIssueEdit> {
	const sessionId = process.env.ASSIST_SESSION_ID;
	if (process.env.ASSIST_SESSION !== "1" || !sessionId)
		return { body: body.proposed, screenshots };

	const decision = await awaitPreviewApproval(
		"GitHub issue edit preview",
		{
			sessionId,
			requestId: randomUUID(),
			title,
			body: body.proposed,
			previousBody: body.current,
			prNumber: null,
			kind: "github-issue-edit",
			metadata: metadata.length ? metadata : undefined,
			screenshots: screenshots.length
				? await stageScreenshots(screenshots)
				: undefined,
		},
		{
			saveEditedBody: working.save,
			rejectionAdvice: `Nothing was pushed. The pane's markdown, including any collapses already applied, is at ${working.path}. Revise that file in place — do not recompose the body from scratch — then re-run this command to preview the revision.`,
		},
	);

	return {
		body: decision.body ?? body.proposed,
		screenshots: decision.screenshots ?? [],
	};
}
