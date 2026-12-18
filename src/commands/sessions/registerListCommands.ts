import type { Command } from "commander";
import { internalCommand } from "../../shared/internalCommand";
import { lazyAction } from "../../shared/lazyAction";

export function registerListCommands(cmd: Command): void {
	internalCommand(
		cmd
			.command("list")
			.description(
				"List every session on this node and linked nodes, with the ids other sessions commands accept",
			)
			.option("--json", "Print the sessions as JSON")
			.option(
				"--node <name>",
				"Only list sessions on this node (local for this one)",
			)
			.action(lazyAction(() => import("./list/listSessions"), "listSessions")),
		"agents driving other sessions",
	);

	cmd
		.command("idle-compactions")
		.description(
			"Summarise idle compactions: count, p50/p90 duration and the share that finished within the cache TTL",
		)
		.action(
			lazyAction(
				() => import("./idleCompactions/idleCompactions"),
				"idleCompactions",
			),
		);
}
