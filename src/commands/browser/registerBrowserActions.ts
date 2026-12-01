import type { Command } from "commander";
import { lazyAction } from "../../shared/lazyAction";
import { withTargetOptions } from "./withTargetOptions";

export function registerBrowserActions(command: Command): void {
	withTargetOptions(
		command
			.command("click <ref>")
			.description(
				"Click the element with this ref_N id from `assist browser read` through synthetic pointer and mouse events, then print the tab URL once the page settles",
			),
	).action(lazyAction(() => import("./browserClick"), "browserClick"));

	withTargetOptions(
		command
			.command("type <ref> <text>")
			.description(
				"Replace the value of the field with this ref_N id with <text>, firing input and change events, then print the tab URL once the page settles",
			)
			.option("--submit", "Press Enter after typing"),
	).action(lazyAction(() => import("./browserType"), "browserType"));

	withTargetOptions(
		command
			.command("navigate <target>")
			.description(
				"Load an http(s) URL in the target tab (https:// is assumed when no scheme is given), or go back or forward, then print the tab URL once it settles",
			),
	).action(lazyAction(() => import("./browserNavigate"), "browserNavigate"));
}
