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
					"Fill the visible username/email, password and one-time code fields on the target tab, or in the iframe named by --frame, from the 1Password Login item whose website is on that page's host (or a parent domain of it), or in a tab opened with `tabs --open --login` from that login's item, reading the values through the 1Password CLI without printing them. Fills whichever of the fields the page shows, so a multi-step sign-in (username, then password, then code) takes a run per step; prints the item and the fields filled and leaves submitting the form to you",
				)
				.option(
					"--item <name-or-id>",
					"Use this 1Password item instead of the tab's login or matching the page's host, such as when several items match",
				)
				.option(
					"--frame <ref>",
					"Sign in to the page embedded by this iframe (its ref from `assist browser read`), such as a payment provider inside a checkout, matching items against that page's host",
				)
				.option(
					"--username-ref <ref>",
					"Fill the username into this field instead of the one detected",
				)
				.option(
					"--password-ref <ref>",
					"Fill the password into this field instead of the one detected",
				)
				.option(
					"--code-ref <ref>",
					"Fill the item's current one-time code into this field instead of the one detected",
				),
		),
	).action(lazyAction(() => import("./signin/browserSignin"), "browserSignin"));
}
