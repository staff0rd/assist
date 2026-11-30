import { editIssueBodyFile } from "../editIssueBodyFile";
import { readIssue } from "../readIssue";
import { writeIssueWorkingFile } from "../writeIssueWorkingFile";
import { bodyDiff } from "./bodyDiff";
import { composeStoryBody } from "./composeStoryBody";
import type { RefinePushResult } from "./RefinePreview";
import type { RefineStoryRequest } from "./refineStoriesSchema";

export function pushRefinedStory({
	story,
	openedBody,
}: RefineStoryRequest): RefinePushResult {
	const { number, repo, title } = story;
	const issue = readIssue(number, repo);
	if (issue.body !== openedBody)
		return { status: "changed", diff: bodyDiff(openedBody, issue.body) };
	const body = composeStoryBody(issue.body, story);
	const bodyPath = writeIssueWorkingFile(
		repo,
		number,
		`${repo}#${number}`,
		issue.updatedAt,
		body,
	);
	try {
		editIssueBodyFile(
			number,
			repo,
			bodyPath,
			issue.title === title ? undefined : title,
			"pipe",
		);
	} catch (error) {
		const stderr = (error as { stderr?: Buffer }).stderr?.toString().trim();
		throw new Error(stderr || `Could not push ${repo}#${number} to GitHub`);
	}
	return { status: "pushed", body };
}
