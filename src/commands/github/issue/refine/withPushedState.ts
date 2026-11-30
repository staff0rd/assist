import { fetchIssue } from "../fetchIssue";
import { validateIssueBody } from "../validateIssueBody";
import { composeStoryBody } from "./composeStoryBody";
import type { RefinePreviewStory } from "./RefinePreview";
import type { RefineStory } from "./refineStoriesSchema";

export function withPushedState(story: RefineStory): RefinePreviewStory {
	const issue = fetchIssue(story.number, story.repo);
	const body = composeStoryBody(issue.body, story);
	validateIssueBody(story.title, body);
	return {
		...story,
		pushed: issue.title === story.title && body === issue.body,
		openedBody: issue.body,
	};
}
