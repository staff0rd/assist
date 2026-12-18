import type { Command } from "commander";
import { internalCommand } from "../../shared/internalCommand";
import { lazyAction } from "../../shared/lazyAction";
import { sessionIdHelp } from "./sessionIdHelp";

export function registerRestartCommand(cmd: Command): void {
	internalCommand(
		cmd
			.command("restart")
			.description(
				"Restart sessions, resuming their conversations (--fresh starts them over)",
			)
			.argument("<ids...>", sessionIdHelp)
			.option("--fresh", "Start over without resuming the conversation")
			.action(lazyAction(() => import("./restartSessions"), "restartSessions")),
		"agents recovering stuck sessions",
	);
}
