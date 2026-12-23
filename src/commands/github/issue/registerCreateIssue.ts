import type { Command } from "commander";
import { collect } from "../../prs/collect";
import { addCreateIssueMetadataOptions } from "./addCreateIssueMetadataOptions";
import { createIssueHelpText } from "./createIssueHelpText";
import { internalCommand } from "../../../shared/internalCommand";
import { lazyAction } from "../../../shared/lazyAction";

export function registerCreateIssue(issueCommand: Command): void {
	const createCommand = addCreateIssueMetadataOptions(
		issueCommand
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
			),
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
