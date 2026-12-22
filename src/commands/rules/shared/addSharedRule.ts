import { readBodyArgument } from "../../prs/readBodyArgument";
import { applySharedRuleChange } from "./applySharedRuleChange";
import { knownRepoOrigins } from "./knownRepoOrigins";
import { readSharedRules } from "./readSharedRules";
import { resolveSharedRuleRepo } from "./resolveSharedRuleRepo";

type AddSharedRuleOptions = { text: string; repo: string[] };

export async function addSharedRule(
	title: string,
	options: AddSharedRuleOptions,
): Promise<void> {
	const text = await readBodyArgument(options.text);
	const rules = await readSharedRules();
	const cwd = process.cwd();
	const known = await knownRepoOrigins(rules, cwd);
	const repos = options.repo.map((repo) =>
		resolveSharedRuleRepo(repo, known, cwd),
	);
	await applySharedRuleChange(rules, {
		after: {
			title: title.trim(),
			text: text.trim(),
			repos: [...new Set(repos)],
		},
	});
}
