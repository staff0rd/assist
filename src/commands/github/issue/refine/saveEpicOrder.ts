import { runGhGraphqlJson } from "../../../../shared/runGhGraphqlJson";
import { parseRepoSlug } from "../parseRepoSlug";
import type { RefineOrderRequest } from "./refineStoriesSchema";
import { storyKey } from "./storyKey";

const QUERY = `query($owner: String!, $name: String!, $number: Int!) {
	repository(owner: $owner, name: $name) {
		issue(number: $number) {
			id
			subIssues(first: 100) { nodes { id number repository { nameWithOwner } } }
		}
	}
}`;

const REPRIORITIZE = `mutation($issueId: ID!, $subIssueId: ID!, $afterId: ID!) {
	reprioritizeSubIssue(input: { issueId: $issueId, subIssueId: $subIssueId, afterId: $afterId }) {
		issue { id }
	}
}`;

type SubIssue = {
	id: string;
	number: number;
	repository: { nameWithOwner: string };
};

type EpicResponse = {
	data?: {
		repository?: {
			issue?: { id: string; subIssues?: { nodes?: SubIssue[] } } | null;
		};
	};
};

function readEpic({ epic }: RefineOrderRequest) {
	const { owner, repo } = parseRepoSlug(epic.repo);
	const raw = runGhGraphqlJson(QUERY, {
		owner,
		name: repo,
		number: epic.number,
	});
	const issue = (JSON.parse(raw) as EpicResponse).data?.repository?.issue;
	if (!issue)
		throw new Error(`Could not read epic ${epic.repo}#${epic.number}`);
	const ids = new Map(
		(issue.subIssues?.nodes ?? []).map((node) => [
			storyKey({ repo: node.repository.nameWithOwner, number: node.number }),
			node.id,
		]),
	);
	return { epicId: issue.id, ids };
}

export function saveEpicOrder(request: RefineOrderRequest): void {
	const { epicId, ids } = readEpic(request);
	const ordered = request.stories
		.map((story) => ids.get(storyKey(story)))
		.filter((id): id is string => id !== undefined);
	for (let i = 1; i < ordered.length; i += 1)
		runGhGraphqlJson(REPRIORITIZE, {
			issueId: epicId,
			subIssueId: ordered[i],
			afterId: ordered[i - 1],
		});
}
