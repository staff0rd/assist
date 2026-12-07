import type { Command } from "commander";
import { internalCommand } from "../../../shared/internalCommand";
import { lazyAction } from "../../../shared/lazyAction";

const collect = (value: string, previous: string[]) => [...previous, value];

export function registerLabelIssue(issueCommand: Command): void {
	const labelCommand = issueCommand
		.command("label <number...>")
		.description(
			"Add or remove labels on one or more GitHub issues, without a preview",
		)
		.option(
			"-R, --repo <owner/repo>",
			"Target repository (defaults to the current repo)",
		)
		.option("--add <label>", "Label to add (repeatable)", collect, [])
		.option("--remove <label>", "Label to remove (repeatable)", collect, [])
		.action(lazyAction(() => import("./labelIssue"), "labelIssue"));
	internalCommand(labelCommand, "agents changing an issue's labels");
}
