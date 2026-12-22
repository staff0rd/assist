import { isDeepStrictEqual } from "node:util";
import { readBodyArgument } from "../../prs/readBodyArgument";
import { applySharedRuleChange } from "./applySharedRuleChange";
import { editedRepos, type RepoEdits } from "./editedRepos";
import { findSharedRule } from "./findSharedRule";
import { readSharedRules } from "./readSharedRules";

type EditSharedRuleOptions = RepoEdits & { title?: string; text?: string };

export async function editSharedRule(
	title: string,
	options: EditSharedRuleOptions,
): Promise<void> {
	const text =
		options.text === undefined
			? undefined
			: await readBodyArgument(options.text);
	const rules = await readSharedRules();
	const before = findSharedRule(rules, title);
	const after = {
		title: options.title?.trim() ?? before.title,
		text: text?.trim() ?? before.text,
		repos: await editedRepos(before, rules, options),
	};
	if (isDeepStrictEqual(before, after))
		throw new Error(
			`Nothing to change: "${before.title}" is already like that`,
		);
	await applySharedRuleChange(rules, { before, after });
}
