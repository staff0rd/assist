import type { SharedRuleChange } from "./SharedRuleChange";

type RepoChanges = { kept: string[]; added: string[]; removed: string[] };

export function repoChanges({ before, after }: SharedRuleChange): RepoChanges {
	const was = before?.repos ?? [];
	const now = after?.repos ?? [];
	return {
		kept: now.filter((repo) => was.includes(repo)),
		added: now.filter((repo) => !was.includes(repo)),
		removed: was.filter((repo) => !now.includes(repo)),
	};
}
