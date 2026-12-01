import type { IssueType } from "./fixStructure/types";
import type { CreateIssuePreflight } from "./preflightCreateIssue";
import type { CreateIssueMetadata } from "./resolveCreateIssueMetadata";

export function selectedIssueMetadata(
	{ target, resolved, issueTypes }: CreateIssuePreflight,
	selected: string | null | undefined,
): CreateIssueMetadata | undefined {
	if (selected === undefined) return resolved;
	const issueType: IssueType | undefined =
		selected === null
			? undefined
			: issueTypes.find((type) => type.name === selected);
	if (selected !== null && !issueType) {
		throw new Error(
			`The organisation has no ${selected} issue type. It has ${issueTypes.map((type) => type.name).join(", ")}`,
		);
	}
	return { ...(resolved ?? { target }), issueType };
}
