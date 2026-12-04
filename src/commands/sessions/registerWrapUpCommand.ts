import type { Command } from "commander";
import { internalCommand } from "../../shared/internalCommand";
import { lazyAction } from "../../shared/lazyAction";

function collectItem(value: string, previous: string[]): string[] {
	return [...previous, value];
}

export function registerWrapUpCommand(cmd: Command): void {
	const wrapUp = cmd
		.command("wrap-up")
		.description(
			"Report the current session's wrap-up verdict (called by /wrap-up)",
		);

	internalCommand(
		wrapUp
			.command("done")
			.description("Nothing is left: close the current session")
			.option(
				"--item <text>",
				"Not accepted: a done verdict has no leftovers",
				collectItem,
				[],
			)
			.action(lazyAction(() => import("./wrapUp/wrapUpDone"), "wrapUpDone")),
		"/wrap-up",
	);

	internalCommand(
		wrapUp
			.command("leftovers")
			.description(
				"Record what is left on the current session's card and keep it open",
			)
			.option(
				"--item <text>",
				"One outstanding item (repeat for each; at least one)",
				collectItem,
				[],
			)
			.action(
				lazyAction(() => import("./wrapUp/wrapUpLeftovers"), "wrapUpLeftovers"),
			),
		"/wrap-up",
	);
}
