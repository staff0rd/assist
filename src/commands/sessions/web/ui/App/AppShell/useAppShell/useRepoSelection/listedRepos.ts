import { type MergedRepo, preferredClone } from "../../../../mergeRepos";

export function listedRepos(merged: MergedRepo[], machine: string): string[] {
	const paths = merged
		.filter((repo) => repo.origin || repo.clones[machine])
		.map((repo) => preferredClone(repo, machine));
	// Different repos can share a path across machines; a path is listed once.
	return [...new Set(paths)];
}
