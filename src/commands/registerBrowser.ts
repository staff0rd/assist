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
			"Drive the Firefox profile kept for agents through the assist extension, relayed by the assist web server. `assist browser open` starts it; other connected browsers are reached only with --browser. When a command needs the user's permission for a site, a screenshot or a script, it asks in Firefox. In an assist web session it also asks in the session's preview pane, with no time limit: the command exits with 75 at once, and its output and exit code arrive as the session's next message once the user answers. Elsewhere it waits up to 2 minutes for an answer in Firefox",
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
					"Ask the user to approve a script, in a panel on the target tab and in the session's preview pane, then run it in that tab and print its return value or error. The user can also allow every script on that exact host for 1 hour, which skips the approval until then. The script is the body of an async function: `return` the value to print. To attach a file to a file input, use `assist browser upload` instead: it needs no approval",
				)
				.requiredOption("--file <script>", "JavaScript file to run"),
		),
	).action(lazyAction(() => import("./browser/browserRun"), "browserRun"));

	registerBrowserConsole(browser);
}
