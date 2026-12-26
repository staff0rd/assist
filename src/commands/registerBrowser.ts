import type { Command } from "commander";
import { configHelp } from "../shared/configHelp";
import { browserConfigHelp } from "./browser/browserConfigHelp";
import { registerBrowserActions } from "./browser/registerBrowserActions";
import { registerBrowserConsole } from "./browser/registerBrowserConsole";
import { registerBrowserProbes } from "./browser/registerBrowserProbes";
import { registerBrowserTrees } from "./browser/registerBrowserTrees";
import { withTargetOptions } from "./browser/withTargetOptions";
import { lazyAction } from "../shared/lazyAction";
import { resolveWebServer } from "../shared/webServers/resolveWebServer";
import { withDoingOption } from "./browser/withDoingOption";

export function registerBrowser(program: Command): void {
	const browser = program
		.command("browser")
		.description(
			"Drive the Firefox profile kept for agents through the assist extension, relayed by the assist web server. `assist browser open` starts it; other connected browsers are reached only with --browser",
		);

	configHelp(browser, browserConfigHelp);

	browser.hook("preAction", (_browser, action) => {
		action.setOptionValue("server", resolveWebServer(action.opts().server));
	});

	registerBrowserProbes(browser);

	registerBrowserTrees(browser);

	registerBrowserActions(browser);

	withDoingOption(
		withTargetOptions(
			browser
				.command("run")
				.description(
					"Show a script in an approval panel on the target tab and, once the user clicks Run, print its return value or error. The user can also allow every script on that exact host for 1 hour, which skips the panel until then. The script is the body of an async function: `return` the value to print. To attach a file to a file input, use `assist browser upload` instead: it needs no approval",
				)
				.requiredOption("--file <script>", "JavaScript file to run"),
		),
	).action(lazyAction(() => import("./browser/browserRun"), "browserRun"));

	registerBrowserConsole(browser);
}
