import { runGhGraphqlJson } from "../../../shared/runGhGraphqlJson";

const MUTATION = `mutation($issueId: ID!, $blockingIssueId: ID!) {
	addBlockedBy(input: { issueId: $issueId, blockingIssueId: $blockingIssueId }) {
		issue { id }
	}
}`;

export function addBlockedBy(issueId: string, blockingIssueId: string): void {
	runGhGraphqlJson(MUTATION, { issueId, blockingIssueId });
}
