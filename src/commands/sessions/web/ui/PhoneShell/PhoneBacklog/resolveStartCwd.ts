import type { MergedRepo } from "../../mergeRepos";
import { findRepo } from "../../findRepo";

function sameKey(a: string, b: string): boolean {
	return a.toLowerCase() === b.toLowerCase();
}

export function resolveStartCwd(
	repos: MergedRepo[],
	item: { cwd?: string; origin?: string; key: string },
	key: string,
): string | undefined {
	const scoped = item.cwd ? findRepo(repos, item.cwd, item.key) : undefined;
	const foreign =
		!!item.origin && !!scoped?.origin && !sameKey(scoped.origin, item.origin);
	if (key === item.key && !foreign) return item.cwd;
	const repo =
		(foreign ? undefined : scoped) ??
		repos.find((r) => item.origin && sameKey(r.key, item.origin));
	return repo?.clones[key];
}
