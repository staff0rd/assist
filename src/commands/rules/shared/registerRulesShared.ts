import type { Command } from "commander";
import { configHelp } from "../../../shared/configHelp";
import { registerSharedRuleWrites } from "./registerSharedRuleWrites";
import { sharedRulesConfigHelp } from "./sharedRulesConfigHelp";

export function registerRulesShared(rulesCommand: Command): void {
	const shared = rulesCommand
		.command("shared")
		.description(
			"Read and write shared rules: guidance held once in user (db) that reaches only the repos it lists, matched by git origin",
		);
	configHelp(shared, sharedRulesConfigHelp);

	shared
		.command("list")
		.description("List every shared rule with the repos it applies to")
		.option("--full", "Show each rule's full text as well")
		.action(async (options) => {
			const { listSharedRules } = await import("./listSharedRules");
			const { reportSharedRuleErrors } =
				await import("./reportSharedRuleErrors");
			await reportSharedRuleErrors(() => listSharedRules(options));
		});

	registerSharedRuleWrites(shared);
}
