import { attachArgs } from "../../prs/attachArgs";
import { runGhWithAttachments } from "../../prs/runGhWithAttachments";
import type { PreviewAttachment } from "../../sessions/shared/PreviewAttachment";
import { ghIssueCreateArgs } from "./ghIssueCreateArgs";

export function runGhIssueCreate(
	title: string,
	body: string,
	repo: string | undefined,
	metadata: Parameters<typeof ghIssueCreateArgs>[3],
	attachments: PreviewAttachment[] = [],
): string {
	const args = ghIssueCreateArgs(title, body, repo, metadata);
	args.push(...attachArgs(attachments));
	return runGhWithAttachments(args, attachments);
}
