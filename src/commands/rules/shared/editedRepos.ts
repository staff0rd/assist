import type { SharedRule } from "../../../shared/types";
import { knownRepoOrigins } from "./knownRepoOrigins";
import { resolveSharedRuleRepo } from "./resolveSharedRuleRepo";

export type RepoEdits = { addRepo?: string[]; removeRepo?: string[] };

export async function editedRepos(
	rule: SharedRule,
	rules: SharedRule[],
	{ addRepo = [], removeRepo = [] }: RepoEdits,
): Promise<string[]> {
	const cwd = process.cwd();
	const removed = removeRepo.map((repo) => {
		const origin = resolveSharedRuleRepo(repo, rule.repos, cwd);
		if (!rule.repos.includes(origin))
			throw new Error(`"${rule.title}" does not apply to ${origin}`);
		return origin;
	});
	const known = addRepo.length > 0 ? await knownRepoOrigins(rules, cwd) : [];
	const added = addRepo.map((repo) => resolveSharedRuleRepo(repo, known, cwd));
	const kept = rule.repos.filter((repo) => !removed.includes(repo));
	return [...new Set([...kept, ...added])];
}
