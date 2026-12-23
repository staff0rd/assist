import type { Command } from "commander";
import { configHelp } from "../shared/configHelp";
import { harnessKinds } from "../shared/harnessKinds";
import { cloneConfigHelp } from "./backlog/cloneConfigHelp";
import { harnessConfigHelp } from "./backlog/harnessConfigHelp";
import { harnessDefaultsConfigHelp } from "./backlog/harnessDefaultsConfigHelp";
import { maxHandoffPromptLength } from "./launchInRepo/assertHandoffPromptLength";

type PromptOptions = {
	repo: string;
	branch?: string;
	confirmed?: boolean;
	harness?: string;
	model?: string | false;
};

export function registerPrompt(program: Command): void {
	const command = program
		.command("prompt")
		.argument(
			"[prompt]",
			`Prompt to start the session with, at most ${maxHandoffPromptLength} characters; - reads it from stdin. One starting with / runs as a slash command`,
		)
		.description(
			"Start a session with a prompt in another repo through the sessions daemon. In a web session the prompt is previewed first and the session starts on approval",
		)
		.requiredOption(
			"--repo <repo>",
			"Repo to start the session in: a path, or the folder name of a clone under clone.baseDir",
		)
		.option(
			"--branch <branch>",
			"Branch to start on, local or on origin: in the worktree that has it checked out, else in a new worktree with it checked out. Defaults to a new branch off the repo's default branch; needs worktree.enabled unless the branch is already checked out",
		)
		.option(
			"--confirmed",
			"Start the session without a preview: after the user confirmed the prompt in chat (agents outside a web session), or once the comments from a commented approval are applied to it (web session)",
		)
		.option(
			"--harness <kind>",
			`Coding harness to launch (${harnessKinds.join("|")}); defaults to the target repo's harness.defaults.prompt.harness, then harness.engine`,
		)
		.option(
			"--model <model>",
			"Model to launch the harness with; defaults to harness.defaults.prompt.model while the prompt type's harness is used",
		)
		.option("--no-model", "Launch with the harness's own default model")
		.action(async (prompt: string | undefined, options: PromptOptions) =>
			(await import("./launchInRepo")).launchInRepo("prompt", {
				repo: options.repo,
				branch: options.branch,
				description: prompt,
				harness: options.harness,
				model: options.model,
				confirmed: options.confirmed,
			}),
		);
	configHelp(command, [
		...cloneConfigHelp,
		...harnessConfigHelp,
		...harnessDefaultsConfigHelp,
	]);
}
