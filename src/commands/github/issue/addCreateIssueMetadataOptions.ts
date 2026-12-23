import type { Command } from "commander";
import { collect } from "../../prs/collect";
import { collectLabels } from "./collectLabels";

export function addCreateIssueMetadataOptions(command: Command): Command {
	return command
		.option(
			"--type <name>",
			"Native issue type to set on the new issue (e.g. Bug), chosen from the owner's issue types; omit when the owner has none",
		)
		.option(
			"--parent <issue>",
			"Parent issue to file the new issue under, as owner/repo#number, a github.com issue URL, or a bare number",
		)
		.option(
			"--blocked-by <issue>",
			"Set a Blocked by link from the new issue to this one, given as --parent takes it (repeatable)",
			collect,
			[],
		)
		.option(
			"--project <number>",
			"Number of the repo owner's GitHub Project to add the new issue to",
		)
		.option(
			"--status <name>",
			"Status option to set on the project item (requires --project)",
		)
		.option(
			"--label <name>",
			"Label to apply (repeat the flag, or pass a comma-separated list)",
			collectLabels,
			[],
		)
		.option(
			"--milestone <name>",
			"Open milestone of the target repo to put the new issue on, by title",
		)
		.option(
			"--assignee <login>",
			"Login to assign, or @me (repeat the flag, or pass a comma-separated list); each must be assignable in the target repo",
			collectLabels,
			[],
		);
}
