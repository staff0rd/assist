import type { BlockedByLink } from "./BlockedByLink";
import { fetchIssueSummary } from "./fetchIssueSummary";
import { resolveFixStructureTarget } from "./fixStructure/resolveFixStructureTarget";
import type { IssueRepoTarget } from "./resolveIssueRepoTarget";

export function resolveBlockedByLink(
	target: IssueRepoTarget,
	reference: string,
): BlockedByLink {
	const issue = resolveFixStructureTarget(
		reference,
		`${target.owner}/${target.repo}`,
	);
	const label = `${issue.owner}/${issue.repo}#${issue.number}`;
	try {
		return { ...issue, ...fetchIssueSummary(issue), label };
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		throw new Error(`${label} could not be read: ${message.trim()}`);
	}
}
