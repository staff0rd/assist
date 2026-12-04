import type { PreviewMetadata } from "../../sessions/shared/SessionInfoBase";
import { batchIssueLine } from "./batchIssueLine";
import { BATCH_SEPARATOR, sharedMetadataEntry } from "./batchMetadataPhrase";
import { batchParentHeading } from "./batchParentHeading";
import {
	type BatchParentGroup,
	groupBatchByParent,
} from "./groupBatchByParent";
import { issuePreviewMetadata } from "./issuePreviewMetadata";
import { resolveIssueRepoTarget } from "./resolveIssueRepoTarget";
import type { ResolvedBatchIssue } from "./ResolvedBatchIssue";
import { sharedBatchMetadata, withoutShared } from "./sharedBatchMetadata";

function issueMetadata(issue: ResolvedBatchIssue): PreviewMetadata[] {
	if (issue.resolved)
		return issuePreviewMetadata(issue.resolved).filter(
			({ label }) => label !== "Parent",
		);
	const { owner, repo } = resolveIssueRepoTarget(issue.repo);
	return [{ label: "Repository", value: `${owner}/${repo}` }];
}

function groupLines(
	group: BatchParentGroup,
	lineMetadata: PreviewMetadata[][],
	separator: string,
): string {
	return group.issues
		.map(({ issue, index }) =>
			batchIssueLine(issue, index, lineMetadata[index] ?? []),
		)
		.join(separator);
}

function groupSection(
	group: BatchParentGroup,
	headed: boolean,
	lines: string,
): string {
	return headed ? `${batchParentHeading(group)}\n\n${lines}` : lines;
}

export function batchIssuePreviewBody(issues: ResolvedBatchIssue[]): string {
	const perIssue = issues.map(issueMetadata);
	const shared = sharedBatchMetadata(perIssue);
	const lineMetadata = perIssue.map((items) => withoutShared(items, shared));
	const separator = issues.some((issue) => issue.body.trim()) ? "\n\n" : "\n";
	const groups = groupBatchByParent(issues);
	const hasParents = groups.some((group) => group.parent);
	const sections = groups.map((group) =>
		groupSection(group, hasParents, groupLines(group, lineMetadata, separator)),
	);
	if (shared.length > 0)
		sections.unshift(shared.map(sharedMetadataEntry).join(BATCH_SEPARATOR));
	return sections.join("\n\n");
}
