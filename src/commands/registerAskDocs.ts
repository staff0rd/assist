import type { Command } from "commander";
import { configHelp } from "../shared/configHelp";
import { internalCommand } from "../shared/internalCommand";
import { lazyAction } from "../shared/lazyAction";
import { docsApprovalConfigHelp } from "./docsApproval/docsApprovalConfigHelp";

export function registerAskDocs(program: Command): void {
	internalCommand(
		configHelp(
			program
				.command("ask-docs")
				.description(
					"Ask the user to approve every changed page matching docs.requireApproval, in the session's web preview pane, so assist commit accepts them; editing a page afterwards means asking again",
				)
				.requiredOption("--title <title>", "Pane title")
				.requiredOption(
					"--body <markdown|->",
					"Markdown to show above the list of changed pages, such as their preview links, or - for stdin",
				)
				.action(lazyAction(() => import("./askDocs"), "askDocs")),
			docsApprovalConfigHelp,
		),
		"agents about to commit protected docs pages",
	);
}
