import type { PreviewMetadata } from "../../sessions/shared/SessionInfoBase";
import { issuePreviewMetadata } from "./issuePreviewMetadata";
import { resolveIssueRepoTarget } from "./resolveIssueRepoTarget";
import type { ResolvedBatchIssue } from "./resolveCreateIssueBatch";

function issueMetadata(issue: ResolvedBatchIssue): PreviewMetadata[] {
	if (issue.resolved) return issuePreviewMetadata(issue.resolved);
	const { owner, repo } = resolveIssueRepoTarget(issue.repo);
	return [{ label: "Repository", value: `${owner}/${repo}` }];
}

function metadataLines(issue: ResolvedBatchIssue): string[] {
	return issueMetadata(issue).map(({ label, value, url }) =>
		url ? `- **${label}:** [${value}](${url})` : `- **${label}:** ${value}`,
	);
}

function issueSection(issue: ResolvedBatchIssue, index: number): string {
	const lines = [`## ${index + 1}. ${issue.title}`, ""];
	const metadata = metadataLines(issue);
	if (metadata.length > 0) lines.push(...metadata, "");
	lines.push(issue.body.trim() || "_No body_");
	return lines.join("\n");
}

export function batchIssuePreviewBody(issues: ResolvedBatchIssue[]): string {
	return issues.map(issueSection).join("\n\n---\n\n");
}
