import { runGhGraphqlJson } from "../../../shared/runGhGraphqlJson";

const MUTATION = `mutation($issueId: ID!, $blockingIssueId: ID!) {
	removeBlockedBy(input: { issueId: $issueId, blockingIssueId: $blockingIssueId }) {
		issue { id }
	}
}`;

export function removeBlockedBy(
	issueId: string,
	blockingIssueId: string,
): void {
	runGhGraphqlJson(MUTATION, { issueId, blockingIssueId });
}
