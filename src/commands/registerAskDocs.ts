import type { Command } from "commander";
import { configHelp } from "../shared/configHelp";
import { internalCommand } from "../shared/internalCommand";
import { lazyAction } from "../shared/lazyAction";
import { docsApprovalConfigHelp } from "./docsApproval/docsApprovalConfigHelp";

const calledBy = "agents about to commit protected docs pages";

export function registerAskDocs(program: Command): void {
	// why: commander enforces a parent's requiredOption on its subcommands, so confirm would demand --title; askDocs checks both instead
	const askDocs = configHelp(
		program
			.command("ask-docs")
			.description(
				"Ask the user to approve every changed page matching docs.requireApproval, in the session's web preview pane, so assist commit accepts them; editing a page afterwards means asking again. Outside a web session, prints the pages and sends the user a pin to confirm",
			)
			.option("--title <title>", "Pane title (required)")
			.option(
				"--body <markdown|->",
				"Markdown to show above the list of changed pages, such as their preview links, or - for stdin (required)",
			)
			.action(lazyAction(() => import("./askDocs"), "askDocs")),
		docsApprovalConfigHelp,
	);
	internalCommand(askDocs, calledBy);

	internalCommand(
		askDocs
			.command("confirm")
			.description(
				"Confirm a pin from 'ask-docs' to approve the pages it listed, as they were then",
			)
			.argument("<pin>", "Pin issued by 'ask-docs'")
			.action(
				lazyAction(
					() => import("./docsApproval/confirmDocsApproval"),
					"confirmDocsApproval",
				),
			),
		calledBy,
	);
}
