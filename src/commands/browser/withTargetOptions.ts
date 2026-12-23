import type { Command } from "commander";

export const SERVER_OPTION = [
	"--server <url>",
	"assist web server the extension connects to",
	"http://localhost:3100",
] as const;

export const BROWSER_OPTION = [
	"--browser <id>",
	"Send the command to this connected browser (its id or name, as `assist browser status` prints them) instead of the profile kept for agents (`browser.agentProfile`). Only for when the user asks for help on a page they have open, or a rule names another profile",
] as const;

export function withTargetOptions(command: Command): Command {
	return command
		.option(
			"--url <substring>",
			"Target the most recently active tab whose URL contains this, instead of the focused window's active tab",
		)
		.option(...BROWSER_OPTION)
		.option(...SERVER_OPTION);
}
