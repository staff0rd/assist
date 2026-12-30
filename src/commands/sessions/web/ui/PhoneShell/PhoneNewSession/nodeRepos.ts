import { findRepo } from "../../findRepo";
import type { MergedRepo } from "../../mergeRepos";

export function nodeRepos(repos: MergedRepo[], key: string): string[] {
	return repos.flatMap((repo) => (repo.clones[key] ? [repo.clones[key]] : []));
}

export function resolveNodeCwd(
	repos: MergedRepo[],
	key: string,
	picked: string | undefined,
): string {
	const clone = picked && findRepo(repos, picked, key)?.clones[key];
	return clone || nodeRepos(repos, key)[0] || "";
}
