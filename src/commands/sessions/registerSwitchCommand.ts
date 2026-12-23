import type { Command } from "commander";
import { lazyAction } from "../../shared/lazyAction";
import { sessionIdHelp } from "./sessionIdHelp";

export function registerSwitchCommand(cmd: Command): void {
	cmd
		.command("switch")
		.argument("<id>", sessionIdHelp)
		.description("Show a session in the dashboard you used last")
		.action(lazyAction(() => import("./switchSession"), "switchSession"));
}
