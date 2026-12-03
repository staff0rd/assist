import { parseCreatedIssueUrl } from "./parseCreatedIssueUrl";
import { reportPaneEditedIssueBody } from "./reportPaneEditedIssueBody";

export function reportCreatedBodyEdit(
	output: string,
	proposed: string,
	approved: string | undefined,
	created: string,
): void {
	if (approved === undefined || approved === proposed) return;
	let issue: ReturnType<typeof parseCreatedIssueUrl>;
	try {
		issue = parseCreatedIssueUrl(output);
	} catch {
		return;
	}
	reportPaneEditedIssueBody(
		`${issue.owner}/${issue.repo}`,
		issue.number,
		created,
		"before the issue was created",
	);
}
