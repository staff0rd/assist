import { randomUUID } from "node:crypto";
import { approvedRunningMessage } from "../../sessions/shared/approvedRunningMessage";
import { awaitPreviewApproval } from "../../sessions/shared/awaitPreviewApproval";
import { printApprovedComments } from "../../sessions/shared/printApprovedComments";
import { batchIssuePreviewBody } from "./batchIssuePreviewBody";
import type { ResolvedBatchIssue } from "./ResolvedBatchIssue";

function refuse(message: string): never {
	console.error(
		`${message} Nothing was created: a batch is created exactly as previewed. Change the issues JSON and re-run this command instead.`,
	);
	process.exit(1);
}

export async function reviewIssueBatch(
	issues: ResolvedBatchIssue[],
): Promise<void> {
	const sessionId = process.env.ASSIST_SESSION_ID;
	if (process.env.ASSIST_SESSION !== "1" || !sessionId) return;

	const body = batchIssuePreviewBody(issues);
	const count = `${issues.length} GitHub issue${issues.length === 1 ? "" : "s"}`;
	const title = `Create ${count}`;
	const decision = await awaitPreviewApproval(
		"GitHub issue batch preview",
		{
			sessionId,
			requestId: randomUUID(),
			title,
			body,
			prNumber: null,
			kind: "github-issue",
			locateComments: true,
		},
		{
			rejectionAdvice:
				"Nothing was created. Revise the issues JSON and re-run this command with --json to preview the revision.",
		},
	);
	if (decision.body !== undefined && decision.body !== body)
		refuse("The batch preview was edited in the pane.");
	if (decision.screenshots?.length)
		refuse("Screenshots were added to the batch preview.");
	if (decision.comments?.length) printApprovedComments(decision);
	console.log(approvedRunningMessage(`creating ${count} one after another`));
}
