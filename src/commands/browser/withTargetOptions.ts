import type { Command } from "commander";

export const SERVER_OPTION = [
	"--server <url>",
	"assist web server the extension connects to (default: the one running on this computer, else http://localhost:3100)",
] as const;

export const BROWSER_OPTION = [
	"--browser <id>",
	"Send the command to this connected browser (its id or name, as `assist browser status` prints them) instead of the profile kept for agents (`browser.agentProfile`), and reach all of its windows instead of only this session's. Only for when the user asks for help on a page they have open, or a rule names another profile",
] as const;

export function withTargetOptions(command: Command): Command {
	return command
		.option(
			"--url <substring>",
			"Target the most recently active tab whose URL contains this, instead of the active tab in this session's window (with --browser, in the focused window)",
		)
		.option(...BROWSER_OPTION)
		.option(...SERVER_OPTION);
}
