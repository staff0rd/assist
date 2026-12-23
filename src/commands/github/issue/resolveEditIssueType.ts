import { attemptEditIssueChange } from "./attemptEditIssueChange";
import { resolveIssueType } from "./fixStructure/resolveIssueType";
import { resolveOrgIssueTypes } from "./fixStructure/resolveOrgIssueTypes";
import type { IssueType } from "./fixStructure/types";

export function resolveEditIssueType(
	owner: string,
	child: string,
	type: string,
): IssueType {
	return attemptEditIssueChange(`the issue type of ${child}`, () =>
		resolveIssueType(resolveOrgIssueTypes(owner), type),
	);
}
