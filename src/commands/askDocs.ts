import { randomUUID } from "node:crypto";
import { failAskDocs } from "./docsApproval/failAskDocs";
import { formatDocsPages } from "./docsApproval/formatDocsPages";
import { requestDocsApprovalPin } from "./docsApproval/requestDocsApprovalPin";
import { requireChangedDocsPages } from "./docsApproval/requireChangedDocsPages";
import { readBodyArgument } from "./prs/readBodyArgument";
import { awaitPreviewApproval } from "./sessions/shared/awaitPreviewApproval";
import { printApprovedComments } from "./sessions/shared/printApprovedComments";

export async function askDocs({
	title,
	body: bodyArgument,
}: {
	title?: string;
	body?: string;
}): Promise<void> {
	if (title === undefined || bodyArgument === undefined)
		failAskDocs("--title <title> and --body <markdown|-> are required.");
	const text = await readBodyArgument(bodyArgument);
	if (text.trim().length === 0)
		failAskDocs("--body is empty; there is nothing to ask about.");
	const docsApproval = requireChangedDocsPages();

	const body = `${text.trimEnd()}\n\n${formatDocsPages(docsApproval.pages)}`;
	const sessionId = process.env.ASSIST_SESSION_ID;
	if (process.env.ASSIST_SESSION !== "1" || !sessionId) {
		console.log(body);
		if (!(await requestDocsApprovalPin(title, docsApproval)))
			failAskDocs(
				"could not deliver the confirmation pin via notification. Nothing was approved, and the pages cannot be until the notification channel works.",
			);
		return;
	}

	const decision = await awaitPreviewApproval(
		title,
		{
			sessionId,
			requestId: randomUUID(),
			title,
			body,
			prNumber: null,
			kind: "ask",
			docsApproval,
		},
		{
			rejectionAdvice:
				"Revise the pages to address the reason and every comment above, then re-run `assist ask-docs`.",
		},
	);

	printApprovedComments(decision);
}
