import { validateProposedContent } from "../../../shared/validateProposedContent";
import type { BatchIssue } from "./createIssueBatchSchema";
import { orderBatchByParent } from "./groupBatchByParent";
import { resolveBatchParentTitles } from "./resolveBatchParentTitles";
import type { ResolvedBatchIssue } from "./ResolvedBatchIssue";
import { resolveCreateIssueMetadata } from "./resolveCreateIssueMetadata";

export function batchIssueLabel(index: number, title: string): string {
	return `Issue ${index + 1} ("${title}")`;
}

function resolveBatchIssue(issue: BatchIssue): ResolvedBatchIssue {
	const resolved = resolveCreateIssueMetadata({
		repo: issue.repo,
		type: issue.type,
		parent: issue.parent,
		blockedBy: issue.blockedBy,
		project: issue.project,
		status: issue.status,
		label: issue.labels,
		milestone: issue.milestone,
		assignee: issue.assignees,
	});
	return { ...issue, resolved };
}

export function resolveCreateIssueBatch(
	issues: BatchIssue[],
): ResolvedBatchIssue[] {
	issues.forEach((issue, index) => {
		validateProposedContent(
			{ subject: `Issue ${index + 1}`, context: "GitHub issues" },
			issue.title,
			issue.body,
		);
	});

	const failures: string[] = [];
	const resolved = issues.flatMap((issue, index) => {
		try {
			return [resolveBatchIssue(issue)];
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error);
			failures.push(`${batchIssueLabel(index, issue.title)}: ${message}`);
			return [];
		}
	});

	if (failures.length > 0) {
		console.error(
			`Nothing was created: ${failures.length} of ${issues.length} issues could not be resolved.`,
		);
		for (const failure of failures) console.error(`  ${failure}`);
		process.exit(1);
	}
	return orderBatchByParent(resolveBatchParentTitles(resolved));
}
