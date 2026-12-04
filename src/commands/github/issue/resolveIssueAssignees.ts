import { runGhGraphqlJson } from "../../../shared/runGhGraphqlJson";
import type { IssueRepoTarget } from "./resolveIssueRepoTarget";

const ASSIGNABLE_QUERY = `query($owner: String!, $repo: String!, $query: String!) {
	repository(owner: $owner, name: $repo) {
		assignableUsers(query: $query, first: 100) {
			nodes { login }
		}
	}
}`;

const VIEWER_QUERY = "query { viewer { login } }";

type AssignableResponse = {
	data?: {
		repository?: {
			assignableUsers?: { nodes?: ({ login?: string } | null)[] } | null;
		} | null;
	};
};

function readViewerLogin(): string {
	const login = (
		JSON.parse(runGhGraphqlJson(VIEWER_QUERY, {})) as {
			data?: { viewer?: { login?: string } };
		}
	).data?.viewer?.login;
	if (!login) throw new Error("Could not read the signed-in GitHub login");
	return login;
}

function resolveAssignee(target: IssueRepoTarget, wanted: string): string {
	const login = wanted === "@me" ? readViewerLogin() : wanted.replace(/^@/, "");
	const users = (
		JSON.parse(
			runGhGraphqlJson(ASSIGNABLE_QUERY, { ...target, query: login }),
		) as AssignableResponse
	).data?.repository?.assignableUsers;
	if (!users) {
		throw new Error(
			`No assignable users could be read for ${target.owner}/${target.repo}`,
		);
	}
	const match = (users.nodes ?? []).find(
		(node) => node?.login?.toLowerCase() === login.toLowerCase(),
	)?.login;
	if (!match) {
		throw new Error(
			`${login} can't be assigned in ${target.owner}/${target.repo}: they need access to the repository`,
		);
	}
	return match;
}

export function resolveIssueAssignees(
	target: IssueRepoTarget,
	wanted: string[],
): string[] {
	return [...new Set(wanted.map((login) => resolveAssignee(target, login)))];
}
