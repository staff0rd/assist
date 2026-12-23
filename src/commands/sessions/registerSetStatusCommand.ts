import type { Command } from "commander";
import { internalCommand } from "../../shared/internalCommand";

export function registerSetStatusCommand(cmd: Command): void {
	internalCommand(
		cmd
			.command("set-status <status>")
			.description(
				"Report the current session's status to the sessions daemon (used by Claude Code and Codex hooks)",
			)
			.option(
				"--source <source>",
				"Originating hook (permission, stop, notification, prompt, pretool, posttool)",
			)
			.option(
				"--ack",
				"Retry delivery until the daemon acknowledges it (without it, a single attempt)",
			)
			.action(async (status, options) => {
				const { setSessionStatus } = await import("./setSessionStatus");
				const context = await setSessionStatus(status, {
					source: options.source,
					ack: options.ack,
				});
				if (!context) return;
				const { promptContextOutput } = await import("./promptContextOutput");
				console.log(promptContextOutput(context));
			}),
		"Claude and Codex hooks",
	);
}
