import { readFileSync } from "node:fs";
import { attachArgs } from "../../prs/attachArgs";
import { runGhWithAttachments } from "../../prs/runGhWithAttachments";
import type { PreviewAttachment } from "../../sessions/shared/PreviewAttachment";
import { editIssueBodyFile } from "./editIssueBodyFile";
import { mergeIssueScreenshots } from "./mergeIssueScreenshots";

export function pushIssueBody(
	number: number,
	repo: string | undefined,
	bodyPath: string,
	attachments: PreviewAttachment[] = [],
	title?: string,
): void {
	const repoArgs = [
		...(title === undefined ? [] : ["--title", title]),
		...(repo ? ["--repo", repo] : []),
	];
	if (attachments.length > 0) {
		const body = mergeIssueScreenshots(
			readFileSync(bodyPath, "utf8"),
			attachments,
		);
		process.stdout.write(
			runGhWithAttachments(
				[
					"issue",
					"edit",
					String(number),
					"--body",
					body,
					...repoArgs,
					...attachArgs(attachments),
				],
				attachments,
			),
		);
		return;
	}

	try {
		editIssueBodyFile(number, repo, bodyPath, title);
	} catch {
		process.exit(1);
	}
}
