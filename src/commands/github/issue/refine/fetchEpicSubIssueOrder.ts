import { runGhGraphqlJson } from "../../../../shared/runGhGraphqlJson";
import { parseRepoSlug } from "../parseRepoSlug";
import { storyKey } from "./storyKey";

const QUERY = `query($owner: String!, $name: String!, $number: Int!) {
	repository(owner: $owner, name: $name) {
		issue(number: $number) {
			subIssues(first: 100) { nodes { number repository { nameWithOwner } } }
		}
	}
}`;

type SubIssueNode = { number: number; repository: { nameWithOwner: string } };

type SubIssuesResponse = {
	data?: {
		repository?: { issue?: { subIssues?: { nodes?: SubIssueNode[] } } };
	};
};

export function fetchEpicSubIssueOrder(epic: {
	number: number;
	repo: string;
}): string[] {
	const { owner, repo } = parseRepoSlug(epic.repo);
	let raw: string;
	try {
		raw = runGhGraphqlJson(QUERY, { owner, name: repo, number: epic.number });
	} catch (error) {
		console.error(
			`Could not read the sub-issues of ${epic.repo}#${epic.number}: ${(error as Error).message}`,
		);
		process.exit(1);
	}
	const nodes =
		(JSON.parse(raw) as SubIssuesResponse).data?.repository?.issue?.subIssues
			?.nodes ?? [];
	return nodes.map((node) =>
		storyKey({ repo: node.repository.nameWithOwner, number: node.number }),
	);
}
