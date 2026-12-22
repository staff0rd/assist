import type { Command } from "commander";
import { configHelp } from "../shared/configHelp";
import { adviceConfigHelp } from "./advise/adviceConfigHelp";
import { sharedRulesConfigHelp } from "./rules/shared/sharedRulesConfigHelp";
import { parseAdvicePart } from "./advise/parseAdvicePart";

export function registerAdvise(program: Command): void {
	const adviseCommand = program
		.command("advise")
		.description(
			"Print the advice fragments that apply to this repo, composed from config and repo facts",
		)
		.option(
			"--hook",
			"emit the advice as SessionStart hook JSON (additionalContext)",
		)
		.option(
			"--part <n>",
			"with --hook, emit only this numbered part (from 1) of advice split to fit the per-hook size limit, or nothing when there is no such part",
			parseAdvicePart,
		)
		.option(
			"--explain",
			"list every shipped fragment with whether it was included and why",
		)
		.action(
			async ({
				hook,
				part,
				explain,
			}: {
				hook?: boolean;
				part?: number;
				explain?: boolean;
			}) => {
				const { advise } = await import("./advise/advise");
				await advise({ hook, part, explain });
			},
		);

	configHelp(adviseCommand, [...adviceConfigHelp, ...sharedRulesConfigHelp]);
}
