import { fetchIssueTitle } from "./fetchIssueTitle";
import { parentKey } from "./groupBatchByParent";
import type { ResolvedBatchIssue } from "./ResolvedBatchIssue";

function withParentTitles(issues: ResolvedBatchIssue[]): ResolvedBatchIssue[] {
	const titles = new Map<string, string>();
	return issues.map((issue) => {
		const parent = issue.resolved?.parent;
		if (!parent) return issue;
		const key = parentKey(parent);
		const title = titles.get(key) ?? fetchIssueTitle(parent);
		titles.set(key, title);
		return { ...issue, parentTitle: title };
	});
}

export function resolveBatchParentTitles(
	issues: ResolvedBatchIssue[],
): ResolvedBatchIssue[] {
	try {
		return withParentTitles(issues);
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		console.error(
			`Nothing was created: a parent's title could not be read: ${message}`,
		);
		process.exit(1);
	}
}
