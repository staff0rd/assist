import type { Command } from "commander";
import { lazyAction } from "../../shared/lazyAction";
import { withDoingOption } from "./withDoingOption";
import { BROWSER_OPTION, SERVER_OPTION } from "./withTargetOptions";

export function registerBrowserTabs(command: Command): void {
	withDoingOption(
		command
			.command("tabs")
			.description(
				"List the tabs in this session's window, or every tab with --browser (id, window, URL and title; * marks each window's active tab), or open, close or focus one. The first tab opened starts the session's window, which stays open when the session ends",
			)
			.option(
				"--open <url>",
				"Open an http(s) URL in a new tab. When several `browser.logins` are for that site and --login names none, opens nothing and lists them",
			)
			.option(
				"--login <name>",
				"With --open, open the page as this login from `browser.logins`, in a container that keeps its sign-in apart from other logins; needs the 1Password CLI",
			)
			.option("--close <id>", "Close the tab with this id")
			.option(
				"--focus <id>",
				"Make the tab with this id active and bring its window forward, without taking keyboard focus",
			)
			.option(...BROWSER_OPTION)
			.option(...SERVER_OPTION),
		{ with: ["open", "focus"] },
	).action(lazyAction(() => import("./browserTabs"), "browserTabs"));
}
