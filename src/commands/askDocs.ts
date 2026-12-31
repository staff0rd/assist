import { randomUUID } from "node:crypto";
import { loadConfig } from "../shared/loadConfig";
import { docsApprovalRepo } from "./docsApproval/docsApprovalRepo";
import { formatDocsPages } from "./docsApproval/formatDocsPages";
import { gitTopLevel } from "./docsApproval/gitTopLevel";
import { listChangedDocsPages } from "./docsApproval/listChangedDocsPages";
import { readBodyArgument } from "./prs/readBodyArgument";
import { awaitPreviewApproval } from "./sessions/shared/awaitPreviewApproval";
import { printApprovedComments } from "./sessions/shared/printApprovedComments";

function fail(message: string): never {
	console.error(`Error: ${message}`);
	process.exit(1);
}

export async function askDocs(options: {
	title: string;
	body: string;
}): Promise<void> {
	const text = await readBodyArgument(options.body);
	if (text.trim().length === 0)
		fail("--body is empty; there is nothing to ask about.");
	const globs = loadConfig().docs?.requireApproval ?? [];
	if (globs.length === 0)
		fail(
			"docs.requireApproval is not set, so no page in this repo needs approval.",
		);
	const root = gitTopLevel();
	const pages = listChangedDocsPages(globs, root);
	if (pages.length === 0)
		fail(
			`no page matching docs.requireApproval (${globs.join(", ")}) has changed, so there is nothing to approve.`,
		);

	const body = `${text.trimEnd()}\n\n${formatDocsPages(pages)}`;
	const sessionId = process.env.ASSIST_SESSION_ID;
	if (process.env.ASSIST_SESSION !== "1" || !sessionId) {
		console.log(body);
		fail("nothing was approved: approving pages needs an assist web session.");
	}

	const decision = await awaitPreviewApproval(
		options.title,
		{
			sessionId,
			requestId: randomUUID(),
			title: options.title,
			body,
			prNumber: null,
			kind: "ask",
			docsApproval: { repo: docsApprovalRepo(root), pages },
		},
		{
			rejectionAdvice:
				"Revise the pages to address the reason and every comment above, then re-run `assist ask-docs`.",
		},
	);

	printApprovedComments(decision);
}
