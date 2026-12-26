import type { Command } from "commander";
import { lazyAction } from "../../shared/lazyAction";
import { registerBrowserSignin } from "./registerBrowserSignin";
import { registerBrowserUpload } from "./registerBrowserUpload";
import {
	BROWSER_OPTION,
	SERVER_OPTION,
	withTargetOptions,
} from "./withTargetOptions";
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
					"Replace the value of the field with this ref_N id with <text>, firing input and change events, then print the tab URL once the page settles",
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
					"Load an http(s) URL in the target tab (https:// is assumed when no scheme is given), or go back or forward, then print the tab URL once it settles. A URL opens this session's window if it has none",
				),
		),
	).action(lazyAction(() => import("./browserNavigate"), "browserNavigate"));

	withDoingOption(
		command
			.command("tabs")
			.description(
				"List the tabs in this session's window, or every tab with --browser (id, window, URL and title; * marks each window's active tab), or open, close or focus one. The first tab opened starts the session's window, which stays open when the session ends",
			)
			.option("--open <url>", "Open an http(s) URL in a new tab")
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
