import chalk from "chalk";
import { readSharedRules } from "./readSharedRules";

export async function listSharedRules(
	options: { full?: boolean } = {},
): Promise<void> {
	const rules = await readSharedRules();
	if (rules.length === 0) {
		console.log(chalk.gray("No shared rules"));
		return;
	}
	for (const { title, text, repos } of rules) {
		console.log(chalk.cyan(title));
		for (const repo of repos) console.log(`  ${repo}`);
		if (options.full) console.log(`\n${text}\n`);
	}
}
