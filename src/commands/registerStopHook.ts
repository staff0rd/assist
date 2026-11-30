import type { Command } from "commander";
import { internalCommand } from "../shared/internalCommand";

export function registerStopHook(program: Command): void {
	internalCommand(
		program
			.command("stop-hook")
			.description(
				"Stop hook that blocks a turn whose reply promises a backlog draft the turn never made",
			)
			.action(async () => {
				const { stopHook } = await import("./stopHook");
				await stopHook();
			}),
		"the Stop hook",
	);
}
