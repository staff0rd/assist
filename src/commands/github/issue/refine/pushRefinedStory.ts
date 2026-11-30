import { editIssueBodyFile } from "../editIssueBodyFile";
import { readIssue } from "../readIssue";
import { writeIssueWorkingFile } from "../writeIssueWorkingFile";
import { composeStoryBody } from "./composeStoryBody";
import type { RefineStory } from "./refineStoriesSchema";

export function pushRefinedStory(story: RefineStory): void {
	const { number, repo, title } = story;
	const issue = readIssue(number, repo);
	const bodyPath = writeIssueWorkingFile(
		repo,
		number,
		`${repo}#${number}`,
		issue.updatedAt,
		composeStoryBody(issue.body, story),
	);
	try {
		editIssueBodyFile(number, repo, bodyPath, title, "pipe");
	} catch (error) {
		const stderr = (error as { stderr?: Buffer }).stderr?.toString().trim();
		throw new Error(stderr || `Could not push ${repo}#${number} to GitHub`);
	}
}
