import type { PreviewIssueTypes } from "../../sessions/shared/SessionInfoBase";
import type { CreateIssuePreflight } from "./preflightCreateIssue";

export function previewIssueTypes({
	resolved,
	issueTypes,
}: CreateIssuePreflight): PreviewIssueTypes | undefined {
	if (issueTypes.length === 0) return undefined;
	return {
		options: issueTypes.map((type) => type.name),
		selected: resolved?.issueType?.name ?? null,
	};
}
