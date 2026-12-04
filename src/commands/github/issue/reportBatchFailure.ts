import type { ResolvedBatchIssue } from "./ResolvedBatchIssue";
import { batchIssueLabel } from "./resolveCreateIssueBatch";

type BatchFailure = {
	index: number;
	reason: string;
	url: string | undefined;
};

function notCreatedLines(
	issues: ResolvedBatchIssue[],
	failedIndex: number,
): string[] {
	return issues
		.slice(failedIndex + 1)
		.map(
			(issue, offset) =>
				`  ${batchIssueLabel(failedIndex + 1 + offset, issue.title)}`,
		);
}

export function reportBatchFailure(
	issues: ResolvedBatchIssue[],
	created: string[],
	failure: BatchFailure,
): never {
	const failed = issues[failure.index] as ResolvedBatchIssue;
	const outcome = failure.url
		? `it was created at ${failure.url}, but ${failure.reason}`
		: `it was not created: ${failure.reason}`;
	console.error(
		`Batch stopped at ${batchIssueLabel(failure.index, failed.title)}: ${outcome}`,
	);
	console.error(
		created.length
			? `Created before it:\n${created.map((url) => `  ${url}`).join("\n")}`
			: "No issue was created before it.",
	);
	const rest = notCreatedLines(issues, failure.index);
	if (rest.length) console.error(`Not created:\n${rest.join("\n")}`);
	process.exit(1);
}
