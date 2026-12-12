import { loadConfig } from "../../shared/loadConfig";
import { pushCommit } from "../commit/pushCommit";
import { azureDevopsRemote } from "../review/azureDevopsRemote";
import { exitWithError } from "../review/instance/exitWithError";
import { buildReviewReplyBody } from "./buildReviewReplyBody";
import { rejectHarnessNames } from "./rejectHarnessNames";
import { previewTitleLink } from "./previewTitleLink";
import { reviewProposedPrComment } from "./reviewProposedPrComment";
import { getBaseRepoInfo } from "./getBaseRepoInfo";
import { getCurrentPrNumber, isGhNotInstalled } from "./shared";
import { validateShaReferences } from "./validateShaReferences";
import { fetchReview } from "./fetchReview";
import { postIssueComment } from "./postIssueComment";

export async function reviewReply(
	reviewId: number,
	body: string,
): Promise<void> {
	if (!Number.isInteger(reviewId) || reviewId < 1)
		exitWithError("review id must be a positive integer.");
	if (azureDevopsRemote(process.cwd()))
		exitWithError(
			"review-reply is GitHub only; Azure DevOps has no review bodies.",
		);
	if (!body.trim()) exitWithError("Body must not be empty.");
	rejectHarnessNames("Body", body);
	validateShaReferences(body);

	try {
		const prNumber = getCurrentPrNumber();
		const { org, repo } = getBaseRepoInfo();
		const review = fetchReview(
			`repos/${org}/${repo}/pulls/${prNumber}/reviews`,
			reviewId,
		);
		const fullBody = buildReviewReplyBody(review, body);

		pushCommit(loadConfig().worktree?.trunk === true);
		const reference = `#${reviewId}`;
		await reviewProposedPrComment(
			`Reply to review ${reference}`,
			fullBody,
			prNumber,
			previewTitleLink(reference, review.html_url),
		);
		const url = postIssueComment(
			`repos/${org}/${repo}/issues/${prNumber}/comments`,
			fullBody,
		);
		console.log(`Replied to review #${reviewId}: ${url}`);
	} catch (error) {
		if (isGhNotInstalled(error)) {
			console.error("Error: GitHub CLI (gh) is not installed.");
			console.error("Install it from https://cli.github.com/");
			process.exit(1);
		}
		throw error;
	}
}
