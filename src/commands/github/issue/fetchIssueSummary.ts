import { runGhGraphqlJson } from "../../../shared/runGhGraphqlJson";
import type { FixStructureTarget } from "./fixStructure/resolveFixStructureTarget";

const QUERY = `query($owner: String!, $repo: String!, $number: Int!) {
	repository(owner: $owner, name: $repo) {
		issue(number: $number) { id title }
	}
}`;

type IssueSummary = { id: string; title: string };

export function fetchIssueSummary(target: FixStructureTarget): IssueSummary {
	const { owner, repo, number } = target;
	const raw = runGhGraphqlJson(QUERY, { owner, repo, number });
	const issue = (
		JSON.parse(raw) as {
			data?: { repository?: { issue?: IssueSummary | null } | null };
		}
	).data?.repository?.issue;
	if (!issue) throw new Error("no such issue");
	return issue;
}
