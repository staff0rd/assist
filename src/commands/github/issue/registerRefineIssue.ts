import type { Command } from "commander";
import { internalCommand } from "../../../shared/internalCommand";
import { lazyAction } from "../../../shared/lazyAction";

export function registerRefineIssue(issueCommand: Command): void {
	const refineCommand = issueCommand
		.command("refine")
		.description(
			"Refine a set of stories (usually an epic's) criterion by criterion in one live preview pane",
		)
		.requiredOption(
			"--json <file|->",
			"Stories JSON ({epic?: {repo, number}, stories: [{repo, number, title, narrative: {asA, iWant, soThat}, criteria: [..]}]}), or - for stdin",
		)
		.addHelpText(
			"after",
			"\nOpens every story in one preview pane, listed in the epic's sub-issue order and opened on the first story whose title, narrative or criteria differ from GitHub.\nEach criterion is marked To standard or Needs work. Push to GitHub appears on a story once every criterion is To standard: it rewrites the story's title, its As a / I want / so that line and its ## Acceptance criteria list, keeping the rest of the body. Nothing else in the pane writes to GitHub.\nWhen the user presses Done, the command prints each story's verdicts and whether it was pushed.\nOnly runs in an assist session; elsewhere it refuses without writing anything.",
		)
		.action(lazyAction(() => import("./refineIssue"), "refineIssue"));
	internalCommand(refineCommand, "/github");
}
