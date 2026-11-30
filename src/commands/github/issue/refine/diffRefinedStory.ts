import { readIssue } from "../readIssue";
import { bodyDiff } from "./bodyDiff";
import { composeStoryBody } from "./composeStoryBody";
import type { RefineStoryDiff } from "./RefinePreview";
import type { RefineStoryRequest } from "./refineStoriesSchema";

export function diffRefinedStory({
	story,
	openedBody,
}: RefineStoryRequest): RefineStoryDiff {
	const issue = readIssue(story.number, story.repo);
	if (issue.body !== openedBody)
		return { status: "changed", diff: bodyDiff(openedBody, issue.body) };
	return {
		status: "ready",
		diff: bodyDiff(issue.body, composeStoryBody(issue.body, story)),
		...(issue.title === story.title
			? {}
			: { title: { from: issue.title, to: story.title } }),
	};
}
