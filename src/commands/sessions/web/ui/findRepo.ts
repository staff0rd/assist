import { canonicalClonePath } from "./canonicalClonePath";
import type { MergedRepo } from "./mergeRepos";

/** Pass the node `cwd` is on when known: different repos can share a path across machines. */
export function findRepo(
	repos: MergedRepo[],
	cwd: string,
	node?: string,
): MergedRepo | undefined {
	const path = canonicalClonePath(cwd);
	return (
		(node === undefined
			? undefined
			: repos.find((repo) => repo.clones[node] === path)) ??
		repos.find((repo) => Object.values(repo.clones).includes(path))
	);
}
