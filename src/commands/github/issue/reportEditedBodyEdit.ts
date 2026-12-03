import { reportPaneEditedIssueBody } from "./reportPaneEditedIssueBody";

export function reportEditedBodyEdit(
	target: string,
	proposed: string,
	approved: string,
): void {
	if (approved === proposed) return;
	const [slug = "", number = ""] = target.split("#");
	reportPaneEditedIssueBody(
		slug,
		Number(number),
		approved,
		"before it was pushed",
	);
}
