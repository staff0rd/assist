import type { Command } from "commander";
import { configHelp } from "../shared/configHelp";
import { internalCommand } from "../shared/internalCommand";
import { adviceConfigHelp } from "./advise/adviceConfigHelp";
import { registerRulesAdd } from "./rules/registerRulesAdd";
import { registerRulesPropose } from "./rules/registerRulesPropose";
import { registerRulesShared } from "./rules/shared/registerRulesShared";
import { lazyAction } from "../shared/lazyAction";

export function registerRules(program: Command): void {
	const rulesCommand = program
		.command("rules")
		.description("Read and write the CLAUDE.md rules in scope for a path");

	const listCommand = rulesCommand
		.command("list [path]")
		.description(
			"List the rules from the `## Rules` section of every CLAUDE.md from a path's directory up to the repo root (default: cwd)",
		)
		.option("--full", "Show each rule's full description as well as its title")
		.option(
			"--scopes",
			"List the advice.rules entries in config instead, each with its title and text, grouped under the scope id 'assist rules propose' takes",
		)
		.action(
			async (
				target: string | undefined,
				options: { full?: boolean; scopes?: boolean },
			) =>
				options.scopes
					? (await import("./rules/listScopeRules")).listScopeRules(target)
					: (await import("./rules/listRules")).listRules(target, options),
		);
	configHelp(
		listCommand,
		adviceConfigHelp.filter(({ key }) => key === "advice.rules"),
	);

	registerRulesAdd(rulesCommand);
	registerRulesPropose(rulesCommand);
	registerRulesShared(rulesCommand);

	internalCommand(
		rulesCommand
			.command("index")
			.description(
				"Record the directories that carry their own `## Rules` in the repo root's CLAUDE.md, so scoped rules are discoverable from the root. Always repo-wide, resolved from the cwd",
			)
			.action(lazyAction(() => import("./rules/indexRules"), "indexRules")),
		"/fix-rules",
	);
}
