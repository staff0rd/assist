import type { RepoGroup } from "../../shared/RepoGroup";
import { canonicalClonePath } from "./canonicalClonePath";

export type Grouped = { cwd?: string; repoGroup?: RepoGroup };

export function repoGroupKey(session: Grouped): string | undefined {
	return session.repoGroup?.origin || session.cwd || undefined;
}

export function repoGroupCwd(session: Grouped): string | undefined {
	const cwd = session.repoGroup?.clone || session.cwd;
	return cwd ? canonicalClonePath(cwd) : undefined;
}

export function repoKeyForCwd(cwd: string, grouped: Grouped[]): string {
	if (!cwd) return cwd;
	const path = canonicalClonePath(cwd);
	for (const session of grouped) {
		const group = session.repoGroup;
		if (!group) continue;
		if (
			canonicalClonePath(group.clone) === path ||
			canonicalClonePath(session.cwd ?? "") === path
		)
			return group.origin;
	}
	return cwd;
}
