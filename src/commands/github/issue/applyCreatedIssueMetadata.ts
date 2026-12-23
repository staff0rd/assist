import { addCreatedIssueBlockedBy } from "./addCreatedIssueBlockedBy";
import { applyCreatedIssueFields } from "./applyCreatedIssueFields";
import type { CreateIssueMetadata } from "./resolveCreateIssueMetadata";

export function applyResolvedIssueMetadata(
	createOutput: string,
	metadata: CreateIssueMetadata,
): void {
	const issueId = applyCreatedIssueFields(createOutput, metadata);
	if (metadata.blockedBy) addCreatedIssueBlockedBy(issueId, metadata.blockedBy);
}

export function applyCreatedIssueMetadata(
	createOutput: string,
	metadata: CreateIssueMetadata,
): void {
	try {
		applyResolvedIssueMetadata(createOutput, metadata);
	} catch (error) {
		console.error(
			`The issue was created at ${createOutput.trim()}, but ${error instanceof Error ? error.message : String(error)}`,
		);
		process.exit(1);
	}
}
