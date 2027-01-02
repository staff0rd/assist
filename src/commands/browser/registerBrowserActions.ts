import type { Command } from "commander";
import { lazyAction } from "../../shared/lazyAction";
import { registerBrowserLogins } from "./registerBrowserLogins";
import { registerBrowserSignin } from "./registerBrowserSignin";
import { registerBrowserTabs } from "./registerBrowserTabs";
import { registerBrowserUpload } from "./registerBrowserUpload";
import { withTargetOptions } from "./withTargetOptions";
import { withDoingOption } from "./withDoingOption";

export function registerBrowserActions(command: Command): void {
	withDoingOption(
		withTargetOptions(
			command
				.command("click <ref>")
				.description(
					"Click the element with this ref_N id from `assist browser read` through synthetic pointer and mouse events, then print the tab URL once the page settles",
				),
		),
	).action(lazyAction(() => import("./browserClick"), "browserClick"));

	withDoingOption(
		withTargetOptions(
			command
				.command("type <ref> <text>")
				.description(
					"Replace the value of the field with this ref_N id with <text>, firing input and change events, then print the tab URL once the page settles. Works in rich-text editors, such as Discord's search box, and an empty <text> clears the field. Fails, without pressing Enter, when a rich-text field does not take the text",
				)
				.option("--submit", "Press Enter after typing"),
		),
	).action(lazyAction(() => import("./browserType"), "browserType"));

	registerBrowserUpload(command);

	registerBrowserSignin(command);

	withDoingOption(
		withTargetOptions(
			command
				.command("navigate <target>")
				.description(
					"Load an http(s) URL in the target tab (https:// is assumed when no scheme is given), or go back or forward, then print the tab URL once it settles. A URL opens this session's window if it has none. When several `browser.logins` are for that site and the tab was not opened with `tabs --open --login`, loads nothing and lists them",
				),
		),
	).action(lazyAction(() => import("./browserNavigate"), "browserNavigate"));

	registerBrowserTabs(command);

	registerBrowserLogins(command);
}
