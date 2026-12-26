import type { Command } from "commander";
import { resolveWebServer } from "../../shared/webServers/resolveWebServer";
import type { ProposeOptions } from "./rulesPropose";

function withProposeOptions(command: Command): Command {
	return command
		.requiredOption(
			"--scope <id>",
			"Scope id holding the rule: user-db, user-node or repo-db (see 'assist rules list --scopes'), or claude-md:<dir>/ for a CLAUDE.md, with a bare claude-md: for the repo root's",
		)
		.option(
			"--path <path>",
			"Repo path the proposal belongs to, exactly as the Rules page has it (default: cwd)",
		)
		.option(
			"--server <url>",
			"assist web server to file the proposal with (default: the one running on this computer, else http://localhost:3100)",
		);
}

export function registerRulesPropose(rulesCommand: Command): void {
	const proposeCommand = rulesCommand
		.command("propose")
		.description(
			"Propose a change to an existing rule for approval on the Rules page; nothing is written until it is approved there",
		)
		.hook("preAction", (_propose, action) => {
			action.setOptionValue("server", resolveWebServer(action.opts().server));
		});

	withProposeOptions(
		proposeCommand
			.command("edit <rule>")
			.description(
				"Propose new text or a new title for the rule with this exact title or code",
			)
			.option("--text <text>", "New rule text (default: unchanged)")
			.option("--title <title>", "New rule title (default: unchanged)"),
	).action(
		async (
			rule: string,
			options: ProposeOptions & { text?: string; title?: string },
		) => {
			const { rulesPropose } = await import("./rulesPropose");
			const { text, title } = options;
			return rulesPropose(rule, options, { text, title });
		},
	);

	withProposeOptions(
		proposeCommand
			.command("delete <rule>")
			.description("Propose deleting the rule with this exact title or code"),
	).action(async (rule: string, options: ProposeOptions) => {
		const { rulesPropose } = await import("./rulesPropose");
		return rulesPropose(rule, options);
	});
}
