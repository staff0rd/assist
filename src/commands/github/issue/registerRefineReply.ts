import type { Command } from "commander";
import { internalCommand } from "../../../shared/internalCommand";
import { lazyAction } from "../../../shared/lazyAction";

export function registerRefineReply(issueCommand: Command): void {
	const command = issueCommand
		.command("refine-reply")
		.description(
			"Answer a criterion in the open refine pane with revised wording, a reply, a flag with suggested fixes, or a mix",
		)
		.argument("<story>", "Story as owner/repo#number")
		.argument("<criterion>", "Criterion number as shown in the pane")
		.option("--revise <text>", "Revised wording that replaces the criterion")
		.option(
			"--reply <text>",
			"Reply or question shown in the criterion's thread",
		)
		.option(
			"--flag-json <file|->",
			"Flag the criterion with suggested fixes ({reason, fixes: [{label, criteria: [..]}]}; one criterion rewrites it, several split it, none removes it), or - for stdin",
		)
		.addHelpText(
			"after",
			"\nShows the reply and the revised wording in a thread under the criterion in this session's open refine pane (assist github issue refine). A revised criterion replaces the old wording and needs a verdict again. A flag is shown on the criterion (the revised one, when --revise is also given) with a Use button per fix; the pane reports the fix chosen, or undone, to this session. Nothing is written to GitHub.",
		)
		.action(lazyAction(() => import("./refineReply"), "refineReply"));
	internalCommand(command, "/github");
}
