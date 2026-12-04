import { runGhGraphqlJson } from "../../../shared/runGhGraphqlJson";

const QUERY = `query($owner: String!, $repo: String!, $number: Int!) {
	repository(owner: $owner, name: $repo) {
		issue(number: $number) { title }
	}
}`;

export function fetchIssueTitle({
	owner,
	repo,
	number,
}: {
	owner: string;
	repo: string;
	number: number;
}): string {
	const raw = runGhGraphqlJson(QUERY, { owner, repo, number });
	const title = (
		JSON.parse(raw) as {
			data?: { repository?: { issue?: { title?: string } | null } | null };
		}
	).data?.repository?.issue?.title;
	if (title === undefined) {
		throw new Error(`No issue ${owner}/${repo}#${number} could be read`);
	}
	return title;
}
