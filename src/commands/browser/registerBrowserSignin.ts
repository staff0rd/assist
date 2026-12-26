import type { Command } from "commander";
import { lazyAction } from "../../shared/lazyAction";
import { withDoingOption } from "./withDoingOption";
import { withTargetOptions } from "./withTargetOptions";

export function registerBrowserSignin(command: Command): void {
	withDoingOption(
		withTargetOptions(
			command
				.command("signin")
				.description(
					"Fill the visible username/email and password fields on the target tab from the 1Password Login item whose website is on the tab's host (or a parent domain of it), reading the values through the 1Password CLI without printing them. Fills whichever of the fields the page shows, then prints the item and the fields filled; submitting the form is left to you",
				)
				.option(
					"--item <name-or-id>",
					"Use this 1Password item instead of matching the tab's host, such as when several items match",
				),
		),
	).action(lazyAction(() => import("./signin/browserSignin"), "browserSignin"));
}
