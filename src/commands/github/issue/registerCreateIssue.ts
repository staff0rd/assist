import type { Command } from "commander";
import { collect } from "../../prs/collect";
import { collectLabels } from "./collectLabels";
import { createIssueHelpText } from "./createIssueHelpText";
import { internalCommand } from "../../../shared/internalCommand";
import { lazyAction } from "../../../shared/lazyAction";

export function registerCreateIssue(issueCommand: Command): void {
	const createCommand = issueCommand
		.command("create")
		.description("Create a GitHub issue")
		.option("--title <title>", "Issue title")
		.option(
			"--body <body>",
			'Issue body, or - to read it from stdin; may be empty (--body "", or - with empty stdin)',
		)
		.option(
			"-R, --repo <owner/repo>",
			"Target repository (defaults to the current repo)",
		)
		.option(
			"--type <name>",
			"Native issue type to set on the new issue (e.g. Bug), chosen from the owner's issue types; omit when the owner has none",
		)
		.option(
			"--parent <issue>",
			"Parent issue to file the new issue under, as owner/repo#number, a github.com issue URL, or a bare number",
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
		)
		.option(
			"--screenshot <spec>",
			"Attach an image or video as '[Group/]Caption=path' under ## Screenshots (repeatable)",
			collect,
			[],
		)
		.option(
			"--json <file|->",
			"Create several issues under one approval: a JSON array of issues, or - for stdin (see below); not combined with the other options",
		)
		.addHelpText("after", createIssueHelpText)
		.action(lazyAction(() => import("./createIssue"), "createIssue"));
	internalCommand(createCommand, "/github create");
}
