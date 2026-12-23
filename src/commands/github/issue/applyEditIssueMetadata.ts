import { addSubIssue } from "./addSubIssue";
import { applyBlockedByLinks } from "./applyBlockedByLinks";
import { attemptEditIssueChange } from "./attemptEditIssueChange";
import { updateIssueType } from "./fixStructure/updateIssueType";
import type { EditIssueMetadata } from "./resolveEditIssueMetadata";

export function applyEditIssueMetadata(metadata: EditIssueMetadata): void {
	const { child, childId, issueType, parent, blockedBy } = metadata;
	if (issueType) {
		attemptEditIssueChange(`the issue type of ${child}`, () =>
			updateIssueType(childId, issueType.id),
		);
		console.log(`${child} is now a ${issueType.name}`);
	}
	if (parent) {
		attemptEditIssueChange(`the parent of ${child}`, () =>
			addSubIssue(parent.id, childId),
		);
		console.log(`${child} is now a sub-issue of ${parent.label}`);
	}
	if (blockedBy) applyBlockedByLinks(child, childId, blockedBy);
}
