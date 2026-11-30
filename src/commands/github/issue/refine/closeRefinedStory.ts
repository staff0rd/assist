import { runGhGraphqlJson } from "../../../../shared/runGhGraphqlJson";
import { fetchIssueNodeId } from "../fetchIssueNodeId";
import { parseRepoSlug } from "../parseRepoSlug";
import type { RefineCloseRequest } from "./refineStoriesSchema";
import { runRefineGh } from "./runRefineGh";

const REMOVE = `mutation($issueId: ID!, $subIssueId: ID!) {
	removeSubIssue(input: { issueId: $issueId, subIssueId: $subIssueId }) {
		subIssue { id }
	}
}`;

export function closeRefinedStory({
	repo,
	number,
	epic,
}: RefineCloseRequest): void {
	runRefineGh(
		[
			"issue",
			"close",
			String(number),
			"--repo",
			repo,
			"--reason",
			"not planned",
		],
		`Could not close ${repo}#${number}`,
	);
	if (!epic) return;
	runGhGraphqlJson(REMOVE, {
		issueId: fetchIssueNodeId({
			...parseRepoSlug(epic.repo),
			number: epic.number,
		}),
		subIssueId: fetchIssueNodeId({ ...parseRepoSlug(repo), number }),
	});
}
