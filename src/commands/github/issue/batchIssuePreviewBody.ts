import type { PreviewMetadata } from "../../sessions/shared/SessionInfoBase";
import {
	batchMetadataPhrase,
	sharedMetadataEntry,
} from "./batchMetadataPhrase";
import { issuePreviewMetadata } from "./issuePreviewMetadata";
import { resolveIssueRepoTarget } from "./resolveIssueRepoTarget";
import type { ResolvedBatchIssue } from "./resolveCreateIssueBatch";
import { sharedBatchMetadata, withoutShared } from "./sharedBatchMetadata";

const SEPARATOR = " · ";
const BODY_INDENT = "   ";

function issueMetadata(issue: ResolvedBatchIssue): PreviewMetadata[] {
	if (issue.resolved) return issuePreviewMetadata(issue.resolved);
	const { owner, repo } = resolveIssueRepoTarget(issue.repo);
	return [{ label: "Repository", value: `${owner}/${repo}` }];
}

function indentedBody(body: string): string {
	return body
		.split("\n")
		.map((line) => (line.trim() ? `${BODY_INDENT}${line}` : ""))
		.join("\n");
}

function issueLine(
	issue: ResolvedBatchIssue,
	index: number,
	metadata: PreviewMetadata[],
): string {
	const line = [
		`${index + 1}. ${issue.title}`,
		...metadata.map(batchMetadataPhrase),
	].join(SEPARATOR);
	const body = issue.body.trim();
	return body ? `${line}\n\n${indentedBody(body)}` : line;
}

export function batchIssuePreviewBody(issues: ResolvedBatchIssue[]): string {
	const perIssue = issues.map(issueMetadata);
	const shared = sharedBatchMetadata(perIssue);
	const lines = issues.map((issue, index) =>
		issueLine(issue, index, withoutShared(perIssue[index] ?? [], shared)),
	);
	const hasBody = issues.some((issue) => issue.body.trim());
	const sections = [lines.join(hasBody ? "\n\n" : "\n")];
	if (shared.length > 0)
		sections.unshift(shared.map(sharedMetadataEntry).join(SEPARATOR));
	return sections.join("\n\n");
}
