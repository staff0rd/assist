import path from "node:path";
import chalk from "chalk";
import { readRuleScopes } from "./readRuleScopes";
import type { RuleScope } from "./types";

function printScope(scope: RuleScope): void {
	const name = scope.label ? `${scope.name}: ${scope.label}` : scope.name;
	console.log(`${chalk.cyan(scope.id)}  ${chalk.dim(name)}`);
	if (scope.error) {
		console.error(
			chalk.red(`  Could not read ${scope.name} rules: ${scope.error}`),
		);
		process.exitCode = 1;
		return;
	}
	if (scope.rules.length === 0) console.log(chalk.gray("  No rules"));
	for (const rule of scope.rules) {
		console.log(`  ${rule.title}`);
		console.log(`    ${chalk.dim(rule.text)}`);
	}
}

export async function listScopeRules(
	target?: string,
	globalConfigPath?: string,
): Promise<void> {
	const cwd = path.resolve(target ?? process.cwd());
	const scopes = await readRuleScopes(cwd, globalConfigPath);
	for (const scope of scopes)
		if (scope.kind !== "claude-md" && scope.kind !== "shared")
			printScope(scope);
}
