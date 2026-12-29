import type { Command } from "commander";
import { configHelp } from "../../shared/configHelp";
import { lazyAction } from "../../shared/lazyAction";
import { browserConfigHelp } from "./browserConfigHelp";
import { SERVER_OPTION, withTargetOptions } from "./withTargetOptions";
import { withDoingOption } from "./withDoingOption";

export function registerBrowserProbes(command: Command): void {
	withTargetOptions(
		command
			.command("status")
			.description(
				"Print the connected extension's version, the target tab's URL and whether the assist content script runs there. Also says when a newer packed extension is waiting to be installed in the agent profile and what it waits for, or that installing it failed, and whether the agent profile has the Firefox permission for all sites, which screenshots and allowing a site from the preview pane need. Firefox gives it at install; if it is missing in any browser, says so, and the user turns it on in the assist extension's Permissions tab in about:addons",
			),
	).action(lazyAction(() => import("./browserStatus"), "browserStatus"));

	const open = command
		.command("open")
		.description(
			"Start the Firefox profile kept for agents, creating it if it is missing, wait for its assist extension to connect, and for a newer packed one to install, and print its status. Opens nothing when that profile is already connected; other connected browsers don't count. Also lets pages in that profile open popups, as tabs in the session's window, and says when a running one must be restarted for that. Never asks for the Firefox permission for all sites: if the status says it is missing, the user turns it on in the assist extension's Permissions tab in about:addons",
		)
		.option(...SERVER_OPTION)
		.action(lazyAction(() => import("./browserOpen"), "browserOpen"));
	configHelp(open, browserConfigHelp);

	withDoingOption(
		withTargetOptions(
			command
				.command("snapshot")
				.description(
					"Write the target tab's DOM to ~/.assist/browser/<host>-<timestamp>.html and print its path",
				),
		),
	).action(lazyAction(() => import("./browserSnapshot"), "browserSnapshot"));

	withDoingOption(
		withTargetOptions(
			command
				.command("inspect [selector]")
				.description(
					"Print the ancestor chain (tag#id.class), text and size of each element matching a CSS selector or --text, capped",
				)
				.option(
					"--text <text>",
					"Match elements whose own text contains this, instead of a selector",
				),
		),
	).action(lazyAction(() => import("./browserInspect"), "browserInspect"));

	withDoingOption(
		withTargetOptions(
			command
				.command("screenshot")
				.description(
					"Capture the target tab's visible area to ~/.assist/browser/<host>-<timestamp>.png and print its path",
				),
		),
	).action(
		lazyAction(() => import("./browserScreenshot"), "browserScreenshot"),
	);
}
