import { validateProposedContent } from "../../../shared/validateProposedContent";
import { resolveIssueRepoTarget } from "./resolveIssueRepoTarget";
import { reviewProposedIssueComment } from "./reviewProposedIssueComment";
import { patchUnchangedIssueComment } from "./patchUnchangedIssueComment";
import { fetchIssueComment } from "./fetchIssueComment";

type EditIssueCommentOptions = {
	body?: string;
	repo?: string;
};

const USAGE =
	"Usage: assist github issue edit-comment <comment-id> --body <body> [-R <owner>/<repo>]";

export async function editIssueComment(
	commentIdArg: string,
	options: EditIssueCommentOptions,
): Promise<void> {
	const commentId = Number.parseInt(commentIdArg, 10);
	if (!Number.isInteger(commentId) || commentId <= 0 || !options.body) {
		console.error(USAGE);
		process.exit(1);
	}

	const { body } = options;
	const { owner, repo } = resolveIssueRepoTarget(options.repo);
	const target = `${owner}/${repo} comment ${commentId}`;

	validateProposedContent(
		{ subject: "Comment", context: "GitHub issues" },
		"",
		body,
	);

	const comment = fetchIssueComment(owner, repo, commentId);
	if (!comment) {
		console.error(
			`Could not fetch ${target}; check the comment id and repository.`,
		);
		process.exit(1);
	}

	const reference = `${owner}/${repo}#${comment.issueNumber}`;
	const decision = await reviewProposedIssueComment(
		`Amend comment on ${reference}`,
		body,
		[],
		{
			titleLink: { reference, url: comment.htmlUrl },
			previousBody: comment.body,
		},
	);
	if (decision?.screenshots?.length) {
		console.error(
			`Screenshots cannot be uploaded to an amended comment; ${target} was left unchanged. Post them in a new comment with assist github issue comment --screenshot instead.`,
		);
		process.exit(1);
	}

	const url = patchUnchangedIssueComment(owner, repo, commentId, comment, body);
	console.log(`Comment updated: ${url ?? target}`);
}
