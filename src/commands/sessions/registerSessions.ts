import type { Command } from "commander";
import { configHelp } from "../../shared/configHelp";
import { registerNodes } from "./nodes/registerNodes";
import { registerInterruptCommand } from "./registerInterruptCommand";
import { registerListCommands } from "./registerListCommands";
import { registerRestartCommand } from "./registerRestartCommand";
import { registerCloseRenameCommands } from "./registerCloseRenameCommands";
import { registerOutputCommand } from "./registerOutputCommand";
import { registerPreviewCommands } from "./previews/registerPreviewCommands";
import { registerSendCommand } from "./registerSendCommand";
import { registerSetStatusCommand } from "./registerSetStatusCommand";
import { registerSessionsWeb } from "./registerSessionsWeb";
import { registerSwitchCommand } from "./registerSwitchCommand";
import { registerWrapUpCommand } from "./registerWrapUpCommand";
import { harnessDefaultsConfigHelp } from "../backlog/harnessDefaultsConfigHelp";
import { sessionsConfigHelp } from "./sessionsConfigHelp";

export function registerSessions(program: Command): void {
	const cmd = program
		.command("sessions")
		.description("Web dashboard for coding agent sessions")
		.option("--no-open", "Do not open a browser on startup")
		.action(async (_options, command) =>
			(await import("./web")).web({
				port: "3100",
				open: command.optsWithGlobals().open,
			}),
		);

	registerSessionsWeb(cmd);

	registerCloseRenameCommands(cmd);
	registerInterruptCommand(cmd);
	registerRestartCommand(cmd);

	registerListCommands(cmd);

	registerOutputCommand(cmd);
	registerPreviewCommands(cmd);
	registerSendCommand(cmd);
	registerSetStatusCommand(cmd);
	registerSwitchCommand(cmd);
	registerWrapUpCommand(cmd);
	registerNodes(cmd);

	configHelp(cmd, [...sessionsConfigHelp, ...harnessDefaultsConfigHelp]);
}
