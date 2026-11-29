import type { Command } from "commander";
import { registerMergeCommand } from "./transcript/registerMergeCommand";
import { lazyAction } from "../shared/lazyAction";

export function registerTranscript(program: Command): void {
	const transcriptCommand = program
		.command("transcript")
		.description("Meeting transcript utilities");

	transcriptCommand
		.command("clean <path>")
		.description("Clean any .vtt file and write the result to stdout")
		.option("--format <md|vtt>", "output format", "md")
		.option(
			"--timestamps",
			"prefix each speaker turn with its start time (--format md only)",
		)
		.action(lazyAction(() => import("./transcript/clean"), "clean"));

	registerMergeCommand(transcriptCommand);
}
