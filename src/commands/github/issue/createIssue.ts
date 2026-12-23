import { rmSync } from "node:fs";
import { validateProposedContent } from "../../../shared/validateProposedContent";
import { appendScreenshots } from "../../prs/appendScreenshots";
import { applyCreatedIssueMetadata } from "./applyCreatedIssueMetadata";
import { readBodyArgument } from "../../prs/readBodyArgument";
import { reportCreatedBodyEdit } from "./reportCreatedBodyEdit";
import type { CreateIssueOptions } from "./CreateIssueOptions";
import { createIssueBatch } from "./createIssueBatch";
import { reviewIssueCreation } from "./reviewIssueCreation";
import { runGhIssueCreate } from "./runGhIssueCreate";

const USAGE =
	"Usage: assist github issue create --title <title> --body <body|-> [-R <owner>/<repo>] [--type <name>] [--parent <issue>] [--blocked-by <issue>] [--project <number>] [--status <name>] [--label <name>] [--milestone <name>] [--assignee <login>] [--screenshot '[Group/]Caption=path']\n       assist github issue create --json <file|->";

export async function createIssue(options: CreateIssueOptions): Promise<void> {
	if (options.json !== undefined)
		return createIssueBatch(options.json, options);
	if (!options.title || options.body === undefined) {
		console.error(USAGE);
		process.exit(1);
	}

	const { title } = options;
	const body = await readBodyArgument(options.body, { allowEmpty: true });
	validateProposedContent(
		{ subject: "Issue", context: "GitHub issues" },
		title,
		body,
	);

	const { decision, resolved, attachments } = await reviewIssueCreation(
		title,
		body,
		options,
	);

	const created = appendScreenshots(decision?.body ?? body, attachments);
	const output = runGhIssueCreate(
		title,
		created,
		options.repo,
		resolved,
		attachments,
	);
	console.log(output.trim());
	if (decision) rmSync(decision.draftPath, { force: true });

	if (resolved) applyCreatedIssueMetadata(output, resolved);

	reportCreatedBodyEdit(output, body, decision?.body, created);
}
