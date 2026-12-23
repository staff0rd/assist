import { fetchIssueComment, type IssueComment } from "./fetchIssueComment";
import { patchIssueComment } from "./patchIssueComment";

export function patchUnchangedIssueComment(
	owner: string,
	repo: string,
	commentId: number,
	fetched: IssueComment,
	body: string,
): string | undefined {
	const target = `${owner}/${repo} comment ${commentId}`;
	const current = fetchIssueComment(owner, repo, commentId);
	if (!current) {
		console.error(
			`Could not fetch ${target} again to check it is unchanged. Nothing was saved.`,
		);
		process.exit(1);
	}
	if (
		current.updatedAt !== fetched.updatedAt ||
		current.body !== fetched.body
	) {
		console.error(
			`${target} was updated on GitHub after it was fetched. Nothing was saved; fetch the comment and run edit-comment again to preview against the new text.`,
		);
		process.exit(1);
	}
	return patchIssueComment(owner, repo, commentId, body);
}
