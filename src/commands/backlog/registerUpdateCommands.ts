import type { Command } from "commander";
import { internalCommand } from "../../shared/internalCommand";
import { registerUpdatePhaseCommand } from "./registerUpdatePhaseCommand";
import { registerUpdateFieldCommand } from "./registerUpdateFieldCommand";
import { lazyAction } from "../../shared/lazyAction";

export function registerUpdateCommands(cmd: Command): void {
	registerUpdateFieldCommand(cmd);
	registerUpdatePhaseCommand(cmd);

	cmd
		.command("remove-phase <id> <phase>")
		.description("Remove a plan phase from a backlog item")
		.action(lazyAction(() => import("./removePhase"), "removePhase"));

	internalCommand(
		cmd
			.command("update-plan <id>")
			.description(
				"Replace an item's whole plan from a JSON payload, previewed and applied in one approval",
			)
			.requiredOption(
				"--json <file|->",
				"Path to a JSON payload of { phases: [{ name, tasks, dependsOn? }], manualChecks? }, or - to read it from stdin. manualChecks replaces the item's checks (raised during Review); omit it to keep them",
			)
			.action(lazyAction(() => import("./updatePlan"), "updatePlan")),
		"/refine",
	);

	cmd
		.command("move-phase <id> <from> <to>")
		.description(
			"Reorder a plan phase from one 1-based position to another, moving its tasks with it",
		)
		.action(lazyAction(() => import("./movePhase"), "movePhase"));
}
