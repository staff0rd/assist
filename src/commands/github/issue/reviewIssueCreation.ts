import { parseScreenshotSpecs } from "../../prs/parseScreenshotSpecs";
import type { CreateIssueMetadataOptions } from "./hasCreateIssueMetadataOptions";
import { issuePreviewMetadata } from "./issuePreviewMetadata";
import { preflightCreateIssue } from "./preflightCreateIssue";
import { previewIssueTypes } from "./previewIssueTypes";
import { reviewProposedIssue } from "./reviewProposedIssue";
import { selectedIssueMetadata } from "./selectedIssueMetadata";

export async function reviewIssueCreation(
	title: string,
	body: string,
	options: CreateIssueMetadataOptions & { screenshot?: string[] },
) {
	const screenshots = parseScreenshotSpecs(options.screenshot);
	const preflight = preflightCreateIssue(options);
	const decision = await reviewProposedIssue(
		title,
		body,
		options.repo,
		issuePreviewMetadata(preflight.resolved),
		screenshots,
		previewIssueTypes(preflight),
	);
	return {
		decision,
		resolved: selectedIssueMetadata(preflight, decision?.issueType),
		attachments: decision ? (decision.screenshots ?? []) : screenshots,
	};
}
