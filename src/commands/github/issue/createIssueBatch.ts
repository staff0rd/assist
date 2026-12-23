import { readJsonPayload } from "../../backlog/readJsonPayload";
import type { CreateIssueOptions } from "./CreateIssueOptions";
import { createBatchIssues } from "./createBatchIssues";
import { createIssueBatchSchema } from "./createIssueBatchSchema";
import { resolveCreateIssueBatch } from "./resolveCreateIssueBatch";
import { reviewIssueBatch } from "./reviewIssueBatch";

function hasSingleIssueOptions(options: CreateIssueOptions): boolean {
	const {
		json: _json,
		label,
		assignee,
		blockedBy,
		screenshot,
		...scalars
	} = options;
	return (
		Object.values(scalars).some((value) => value !== undefined) ||
		Boolean(
			label?.length ||
			assignee?.length ||
			blockedBy?.length ||
			screenshot?.length,
		)
	);
}

export async function createIssueBatch(
	json: string,
	options: CreateIssueOptions,
): Promise<void> {
	if (hasSingleIssueOptions(options)) {
		console.error(
			"--json takes every issue's title, body and options from the JSON, so it can't be combined with other create options",
		);
		process.exit(1);
	}
	const issues = await readJsonPayload(
		json,
		createIssueBatchSchema,
		"list of issues to create",
	);
	const resolved = resolveCreateIssueBatch(issues);
	await reviewIssueBatch(resolved);
	createBatchIssues(resolved);
}
