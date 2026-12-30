import type { Command } from "commander";
import { internalCommand } from "../shared/internalCommand";
import { lazyAction } from "../shared/lazyAction";
const calledBy = "agents whose docs edit the docs lock blocked";

export function registerDocs(parent: Command): void {
	const docs = parent
		.command("docs")
		.description(
			"Set up docs review for a site, and approve docs changes for a backlog item phase",
		)
		.addHelpText(
			"after",
			"\nTo mark uncommitted changes in another repo's docs preview and comment on them,\nfollow the steps 'assist docs review-setup' prints.",
		);

	docs
		.command("review-setup")
		.description(
			"Print how to turn on docs review in a Starlight site's dev server",
		)
		.action(
			lazyAction(() => import("./docs/docsReviewSetup"), "docsReviewSetup"),
		);

	internalCommand(
		docs
			.command("unlock")
			.description(
				"Page a human with a pin to unlock docs changes for this session's backlog item phase",
			)
			.action(lazyAction(() => import("./docs/docsUnlock"), "docsUnlock")),
		calledBy,
	);

	internalCommand(
		docs
			.command("confirm")
			.description(
				"Confirm a pin from 'docs unlock' to approve docs changes for that backlog item phase",
			)
			.argument("<pin>", "Pin issued by 'docs unlock'")
			.action(lazyAction(() => import("./docs/docsConfirm"), "docsConfirm")),
		calledBy,
	);
}
