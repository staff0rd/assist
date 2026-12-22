import { existsSync } from "node:fs";
import path from "node:path";
import { failRule } from "./failRule";
import { findScopedRule } from "./findScopedRule";
import { postRuleProposal } from "./postRuleProposal";
import { readRuleScopes } from "./readRuleScopes";
import { sameRuleText } from "./sameRuleText";
import { type RuleEdit, toChange } from "./toChange";

export type ProposeOptions = {
	scope: string;
	path?: string;
	server: string;
};

function pathAsRulesPageHasIt(target: string): string {
	return path.isAbsolute(target) ? target : path.resolve(target);
}

export async function rulesPropose(
	name: string,
	options: ProposeOptions,
	edit?: RuleEdit,
	globalConfigPath?: string,
): Promise<void> {
	if (edit && edit.text === undefined && edit.title === undefined)
		return failRule("Pass --text, --title or both to say what changes");
	if (options.scope === "shared")
		return failRule(
			"Shared rules are changed with 'assist rules shared edit' or 'assist rules shared delete'",
		);
	const cwd = pathAsRulesPageHasIt(options.path ?? process.cwd());
	if (!existsSync(cwd)) return failRule(`No such path: ${cwd}`);

	const found = findScopedRule(
		(await readRuleScopes(cwd, globalConfigPath)).filter(
			({ kind }) => kind !== "shared",
		),
		options.scope,
		name,
	);
	if (!found.ok) return failRule(found.error);

	const change = toChange(options.scope, found.rule, edit);
	if (change.kind === "edit" && sameRuleText(change, found.rule))
		return failRule("The rule already has that title and text");

	const error = await postRuleProposal(options.server, cwd, change);
	if (error) return failRule(error);
	console.log(
		`Proposed ${change.kind} of "${name.trim()}" in ${options.scope}; it awaits approval on the Rules page for ${cwd}`,
	);
}
