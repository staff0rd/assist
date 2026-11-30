import type { Command } from "commander";
import { registerBrowserConsole } from "./browser/registerBrowserConsole";
import { withTargetOptions } from "./browser/withTargetOptions";
import { lazyAction } from "../shared/lazyAction";

export function registerBrowser(program: Command): void {
	const browser = program
		.command("browser")
		.description(
			"Probe the live browser tab through the assist extension, relayed by the assist web server",
		);

	withTargetOptions(
		browser
			.command("status")
			.description(
				"Print the connected extension's version, the target tab's URL and whether the assist content script runs there",
			),
	).action(
		lazyAction(() => import("./browser/browserStatus"), "browserStatus"),
	);

	withTargetOptions(
		browser
			.command("snapshot")
			.description(
				"Write the target tab's DOM to ~/.assist/browser/<host>-<timestamp>.html and print its path",
			),
	).action(
		lazyAction(() => import("./browser/browserSnapshot"), "browserSnapshot"),
	);

	withTargetOptions(
		browser
			.command("inspect [selector]")
			.description(
				"Print the ancestor chain (tag#id.class), text and size of each element matching a CSS selector or --text, capped",
			)
			.option(
				"--text <text>",
				"Match elements whose own text contains this, instead of a selector",
			),
	).action(
		lazyAction(() => import("./browser/browserInspect"), "browserInspect"),
	);

	withTargetOptions(
		browser
			.command("read")
			.description(
				"Print the target tab's element tree: one line per element with its role, accessible name, ref_N id and state. On an https:// site that is not an assist host, the first request asks you to allow assist on that domain",
			)
			.option("--interactive", "List only controls (links, buttons, fields)"),
	).action(lazyAction(() => import("./browser/browserRead"), "browserRead"));

	withTargetOptions(
		browser
			.command("run")
			.description(
				"Show a script in an approval panel on the target tab and, once the user clicks Run, print its return value or error. The script is the body of an async function: `return` the value to print",
			)
			.requiredOption("--file <script>", "JavaScript file to run"),
	).action(lazyAction(() => import("./browser/browserRun"), "browserRun"));

	registerBrowserConsole(browser);
}
