import { readIssue } from "./readIssue";
import { writeIssueWorkingFile } from "./writeIssueWorkingFile";

function syncWorkingFile(slug: string, number: number, pushed: string): string {
	const target = `${slug}#${number}`;
	try {
		const issue = readIssue(number, slug);
		return writeIssueWorkingFile(
			slug,
			number,
			target,
			issue.updatedAt,
			issue.body,
		);
	} catch {
		return writeIssueWorkingFile(slug, number, target, "", pushed);
	}
}

export function reportPaneEditedIssueBody(
	slug: string,
	number: number,
	pushed: string,
	when: string,
): void {
	const bodyPath = syncWorkingFile(slug, number, pushed);
	console.log(
		`The body was edited in the preview pane ${when}, so ${slug}#${number} differs from the body you proposed. The body as on GitHub is at ${bodyPath}. For any follow-up change, edit that file in place — do not recompose the body from your own copy — then run \`assist github issue edit ${number} -R ${slug}\` to preview it.`,
	);
}
