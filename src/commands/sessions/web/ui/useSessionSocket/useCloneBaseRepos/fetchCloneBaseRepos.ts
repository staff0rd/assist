import type { CloneBaseRepo } from "../../../../shared/CloneBaseRepo";
import { apiFetch } from "../../apiFetch";
import { withNode } from "../../withNode";

type CloneBaseReposResponse = {
	repos: { name: string; cwd: string; origin?: string }[];
};

export async function fetchCloneBaseRepos(
	node: string | undefined,
	signal: AbortSignal,
): Promise<CloneBaseRepo[] | undefined> {
	const res = await apiFetch(withNode("/api/clone-base-repos", node), {
		signal,
	});
	if (!res.ok) return undefined;
	const body = (await res.json()) as CloneBaseReposResponse;
	return body.repos.map(({ cwd, origin }) => ({ cwd, origin, node }));
}
