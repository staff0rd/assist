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
					"Sign in to the page on the target tab, or in the iframe named by --frame. In a web session, asks the user in the session's preview pane, where they type the details or fill them from 1Password on the computer they are using; assist then submits the site's form, asking again in the same request for a one-time code or after a refused login, and prints only how it ended, so do not fill or submit anything yourself. Elsewhere, fills the fields the page shows from the 1Password Login item whose website is on that page's host (or a parent domain of it), or in a tab opened with `tabs --open --login` from that login's item, through the 1Password CLI on this computer; a multi-step sign-in (username, then password, then code) then takes a run per step, and submitting the form is left to you",
				)
				.option(
					"--item <name-or-id>",
					"In a web session, the 1Password item to offer the user first when several are for the site. Elsewhere, use this item instead of the tab's login or matching the page's host",
				)
				.option(
					"--frame <ref>",
					"Sign in to the page embedded by this iframe (its ref from `assist browser read`), such as a payment provider inside a checkout, taking 1Password items for that page's host",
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
					"Fill the one-time code into this field instead of the one detected",
				),
		),
	).action(lazyAction(() => import("./signin/browserSignin"), "browserSignin"));
}
