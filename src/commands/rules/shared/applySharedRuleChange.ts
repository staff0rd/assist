import chalk from "chalk";
import type { SharedRule } from "../../../shared/types";
import { changedRule } from "./changedRule";
import { replaceSharedRule } from "./replaceSharedRule";
import { reviewSharedRuleChange } from "./reviewSharedRuleChange";
import { saveSharedRuleChange } from "./saveSharedRuleChange";
import type { SharedRuleChange } from "./SharedRuleChange";

function ruleError({ title, text, repos }: SharedRule): string | undefined {
	if (!title || title.includes("\n"))
		return "A shared rule needs a one-line title";
	if (!text.trim()) return "A shared rule needs text";
	if (repos.length === 0)
		return "A shared rule needs at least one repo; to drop the rule, use 'assist rules shared delete'";
	return undefined;
}

export async function applySharedRuleChange(
	rules: SharedRule[],
	change: SharedRuleChange,
): Promise<void> {
	const { before, after } = change;
	const error = after && ruleError(after);
	if (error) throw new Error(error);
	replaceSharedRule(rules, change);
	if (!(await reviewSharedRuleChange(change))) {
		console.log("Nothing written.");
		return;
	}
	await saveSharedRuleChange(change);
	const verb = !before ? "Added" : after ? "Changed" : "Deleted";
	const reach = after ? `, applying to ${after.repos.join(", ")}` : "";
	console.log(
		`${verb} shared rule ${chalk.cyan(changedRule(change).title)} in user (db)${reach}. New sessions on every node pick this up within about a minute.`,
	);
}
