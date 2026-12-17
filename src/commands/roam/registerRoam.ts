import type { Command } from "commander";
import { configHelp } from "../../shared/configHelp";
import { lazyAction } from "../../shared/lazyAction";
import { roamConfigHelp } from "./roamConfigHelp";

export function registerRoam(program: Command): void {
	const roamCommand = program
		.command("roam")
		.description("Roam Research utilities");

	const showActivity = lazyAction(
		() => import("./showActivity"),
		"showActivity",
	);
	const stopActivity = lazyAction(
		() => import("./stopActivity"),
		"stopActivity",
	);

	const showCommand = roamCommand
		.command("show-activity")
		.description(
			"Light the agent icons via the Roam local API and set a random emoji status on your office",
		)
		.action(showActivity);
	configHelp(showCommand, roamConfigHelp);

	const stopCommand = roamCommand
		.command("stop-activity")
		.description(
			"Clear the agent icons via the Roam local API and the emoji status on your office",
		)
		.action(stopActivity);
	configHelp(stopCommand, roamConfigHelp);

	roamCommand
		.command("show-claude-code-icon")
		.description("Deprecated: use show-activity")
		.action(showActivity);

	roamCommand
		.command("stop-claude-code-icon")
		.description("Deprecated: use stop-activity")
		.action(stopActivity);
}
