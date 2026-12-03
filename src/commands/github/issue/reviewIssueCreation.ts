import { parseScreenshotSpecs } from "../../prs/parseScreenshotSpecs";
import type { CreateIssueMetadataOptions } from "./hasCreateIssueMetadataOptions";
import { issuePreviewMetadata } from "./issuePreviewMetadata";
import { preflightCreateIssue } from "./preflightCreateIssue";
import { reviewProposedIssue } from "./reviewProposedIssue";

export async function reviewIssueCreation(
	title: string,
	body: string,
	options: CreateIssueMetadataOptions & { screenshot?: string[] },
) {
	const screenshots = parseScreenshotSpecs(options.screenshot);
	const resolved = preflightCreateIssue(options);
	const decision = await reviewProposedIssue(
		title,
		body,
		options.repo,
		issuePreviewMetadata(resolved),
		screenshots,
	);
	return {
		decision,
		resolved,
		attachments: decision ? (decision.screenshots ?? []) : screenshots,
	};
}
