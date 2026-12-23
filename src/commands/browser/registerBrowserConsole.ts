import type { Command } from "commander";
import { CONSOLE_DEFAULT_LIMIT } from "../extension/consoleCapture/types";
import { parseTopCount } from "../github/parseTopCount";
import { parseSinceDuration } from "./parseSinceDuration";
import { withDoingOption } from "./withDoingOption";
import { withTargetOptions } from "./withTargetOptions";
import { lazyAction } from "../../shared/lazyAction";

export function registerBrowserConsole(browser: Command): void {
	withDoingOption(
		withTargetOptions(
			browser
				.command("console")
				.description(
					"Print the target tab's recorded console warnings and errors, uncaught errors and unhandled rejections, oldest first. Recording is opt-in on the extension's options page",
				)
				.option(
					"--all",
					"Print entries from every tab open in this session's window, not just the target tab; with --browser, from every tab, closed ones included",
				)
				.option(
					"--since <duration>",
					"Only entries newer than this (e.g. 30s, 10m, 2h)",
					parseSinceDuration,
				)
				.option(
					"--grep <text>",
					"Only entries whose message, stack or URL contains this (case-insensitive)",
				)
				.option(
					"--limit <n>",
					"Print at most the newest n matching entries",
					parseTopCount,
					CONSOLE_DEFAULT_LIMIT,
				),
		),
		{ unless: "all" },
	).action(lazyAction(() => import("./browserConsole"), "browserConsole"));
}
