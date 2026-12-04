import type { ResolvedBatchIssue } from "./ResolvedBatchIssue";
import type { CreateIssueParent } from "./resolveCreateIssueParent";

export type BatchParentGroup = {
	parent: CreateIssueParent | undefined;
	issues: { issue: ResolvedBatchIssue; index: number }[];
};

export function parentKey({ owner, repo, number }: CreateIssueParent): string {
	return `${owner}/${repo}#${number}`;
}

export function groupBatchByParent(
	issues: ResolvedBatchIssue[],
): BatchParentGroup[] {
	const groups = new Map<string, BatchParentGroup>();
	const parentless: BatchParentGroup = { parent: undefined, issues: [] };
	issues.forEach((issue, index) => {
		const parent = issue.resolved?.parent;
		if (!parent) {
			parentless.issues.push({ issue, index });
			return;
		}
		const key = parentKey(parent);
		const group = groups.get(key) ?? { parent, issues: [] };
		group.issues.push({ issue, index });
		groups.set(key, group);
	});
	const grouped = [...groups.values()];
	return parentless.issues.length ? [...grouped, parentless] : grouped;
}

export function orderBatchByParent(
	issues: ResolvedBatchIssue[],
): ResolvedBatchIssue[] {
	return groupBatchByParent(issues).flatMap((group) =>
		group.issues.map(({ issue }) => issue),
	);
}
