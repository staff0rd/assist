import type { Command } from "commander";
import type { HarnessFeature } from "../shared/harnessAdapters/types";
import { configHelp } from "../shared/configHelp";
import { cloneConfigHelp } from "./backlog/cloneConfigHelp";
import { harnessConfigHelp } from "./backlog/harnessConfigHelp";
import { harnessDefaultsConfigHelp } from "./backlog/harnessDefaultsConfigHelp";
import type { LaunchDescriptionOptions } from "./launchDescription";
import { maxHandoffPromptLength } from "./launchInRepo/assertHandoffPromptLength";

const harnessFlag = (feature: HarnessFeature) =>
	`Coding harness to launch (claude|codex|pi); defaults to the configured harness.defaults.<command>.harness, then harness.engine. Exits with the reasons, without launching, when ${feature.label} is unavailable on it`;

export function registerDescriptionLaunch(
	program: Command,
	name: "draft" | "bug",
	slashCommand: string,
	description: string,
	feature: HarnessFeature,
	resumeFlag: string,
	alias?: string,
): void {
	const command = program
		.command(name)
		.argument(
			"[description]",
			`Text to forward to the /${slashCommand} slash command; with --repo, - reads it from stdin`,
		)
		.description(description)
		.option("--once", "Exit when the initial task completes")
		.option(
			"--repo <repo>",
			`Start a new ${name} session through the sessions daemon instead of launching here, in this repo or another; a path (. or any folder inside this checkout means this repo), or the folder name of a clone under clone.baseDir. Needs a description of at most ${maxHandoffPromptLength} characters. In a web session the prompt is previewed first and the session starts on approval`,
		)
		.option(
			"--confirmed",
			"With --repo, start the session without a preview: after the user confirmed the prompt in chat (agents outside a web session), or once the comments from a commented approval are applied to it (web session)",
		)
		.option("--resume-session <id>", resumeFlag)
		.option("--harness <kind>", harnessFlag(feature))
		.option(
			"--model <model>",
			`Model to launch the harness with; defaults to harness.defaults.${name}.model while the ${name} type's harness is used`,
		)
		.option("--no-model", "Launch with the harness's own default model")
		.action(async (text: string | undefined, opts: LaunchDescriptionOptions) =>
			(await import("./launchDescription")).launchDescription(
				name,
				slashCommand,
				feature,
				text,
				opts,
			),
		);
	configHelp(command, [
		...cloneConfigHelp,
		...harnessConfigHelp,
		...harnessDefaultsConfigHelp,
	]);
	if (alias) command.alias(alias);
}
