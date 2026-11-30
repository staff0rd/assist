import { addSubIssue } from "../addSubIssue";
import { fetchIssueNodeId } from "../fetchIssueNodeId";
import { parseCreatedIssueUrl } from "../parseCreatedIssueUrl";
import { parseRepoSlug } from "../parseRepoSlug";
import { bodyDiff } from "./bodyDiff";
import { composeStoryBody } from "./composeStoryBody";
import type { RefineCreateResult } from "./RefinePreview";
import type { RefineNewStoryRequest } from "./refineStoriesSchema";
import { runRefineGh } from "./runRefineGh";

function nodeId(repo: string, number: number): string {
	return fetchIssueNodeId({ ...parseRepoSlug(repo), number });
}

export function createRefinedStory({
	story,
	epic,
	preview,
}: RefineNewStoryRequest): RefineCreateResult {
	const body = composeStoryBody("", story);
	if (preview)
		return {
			status: "ready",
			diff: bodyDiff("", body),
			title: { from: "", to: story.title },
		};
	const output = runRefineGh(
		[
			"issue",
			"create",
			"--repo",
			story.repo,
			"--title",
			story.title,
			"--body-file",
			"-",
		],
		`Could not create the story in ${story.repo}`,
		body,
	);
	const { number } = parseCreatedIssueUrl(output);
	if (epic)
		addSubIssue(nodeId(epic.repo, epic.number), nodeId(story.repo, number));
	return { status: "created", number, body };
}
