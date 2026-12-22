import { randomUUID } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { awaitPreviewApproval } from "../../sessions/shared/awaitPreviewApproval";
import { appendPreviewTarget } from "../../sessions/shared/previewCommandKey";
import type { PreviewDecision } from "../../sessions/shared/PreviewDecision";
import type { PreviewAttachment } from "../../sessions/shared/PreviewAttachment";
import type { PreviewMetadata } from "../../sessions/shared/SessionInfoBase";
import { stageScreenshots } from "../../prs/stageScreenshots";
import { newIssueDraftPath } from "./newIssueDraftPath";
import { resolveIssueRepoTarget } from "./resolveIssueRepoTarget";

type ReviewedIssue = PreviewDecision & { draftPath: string };

function saveDraft(path: string, body: string): void {
	mkdirSync(dirname(path), { recursive: true });
	writeFileSync(path, body);
}

export async function reviewProposedIssue(
	title: string,
	body: string,
	repo: string | undefined,
	metadata: PreviewMetadata[] = [],
	screenshots: PreviewAttachment[] = [],
): Promise<ReviewedIssue | undefined> {
	const sessionId = process.env.ASSIST_SESSION_ID;
	if (process.env.ASSIST_SESSION !== "1" || !sessionId) return undefined;

	const target = resolveIssueRepoTarget(repo);
	const slug = `${target.owner}/${target.repo}`.toLowerCase();
	appendPreviewTarget(`${slug} ${title}`);
	const draftPath = newIssueDraftPath(target, title);
	saveDraft(draftPath, body);

	const decision = await awaitPreviewApproval(
		"GitHub issue preview",
		{
			sessionId,
			requestId: randomUUID(),
			title,
			body,
			prNumber: null,
			kind: "github-issue",
			metadata: metadata.length ? metadata : undefined,
			screenshots: screenshots.length
				? await stageScreenshots(screenshots)
				: undefined,
		},
		{
			saveEditedBody: (edited) => saveDraft(draftPath, edited),
			rejectionAdvice: `Nothing was created. The pane's markdown is at ${draftPath}. Revise that file in place — do not recompose the body from scratch — then re-run this command with --body - < ${draftPath} to preview the revision.`,
		},
	);
	return { ...decision, draftPath };
}
