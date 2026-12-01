import type { Command } from "commander";
import { registerBrowserActions } from "./browser/registerBrowserActions";
import { registerBrowserConsole } from "./browser/registerBrowserConsole";
import { registerBrowserProbes } from "./browser/registerBrowserProbes";
import { withTargetOptions } from "./browser/withTargetOptions";
import { lazyAction } from "../shared/lazyAction";

export function registerBrowser(program: Command): void {
	const browser = program
		.command("browser")
		.description(
			"Probe the live browser tab through the assist extension, relayed by the assist web server",
		);

	registerBrowserProbes(browser);

	registerBrowserActions(browser);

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
