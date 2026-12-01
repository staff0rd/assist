import type { Command } from "commander";
import { lazyAction } from "../../shared/lazyAction";
import { withTargetOptions } from "./withTargetOptions";

export function registerBrowserProbes(command: Command): void {
	withTargetOptions(
		command
			.command("status")
			.description(
				"Print the connected extension's version, the target tab's URL and whether the assist content script runs there",
			),
	).action(lazyAction(() => import("./browserStatus"), "browserStatus"));

	withTargetOptions(
		command
			.command("snapshot")
			.description(
				"Write the target tab's DOM to ~/.assist/browser/<host>-<timestamp>.html and print its path",
			),
	).action(lazyAction(() => import("./browserSnapshot"), "browserSnapshot"));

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
	).action(lazyAction(() => import("./browserInspect"), "browserInspect"));

	withTargetOptions(
		command
			.command("read")
			.description(
				"Print the target tab's element tree: one line per element with its role, accessible name, ref_N id and state. On an https:// site that is not an assist host, the first request asks you to allow assist on that domain",
			)
			.option("--interactive", "List only controls (links, buttons, fields)"),
	).action(lazyAction(() => import("./browserRead"), "browserRead"));

	withTargetOptions(
		command
			.command("find <query>")
			.description(
				"Print the elements whose role, accessible name, text, placeholder or aria-label contains <query>, with the same ref_N ids as `assist browser read`",
			),
	).action(lazyAction(() => import("./browserFind"), "browserFind"));

	withTargetOptions(
		command
			.command("screenshot")
			.description(
				"Capture the target tab's visible area to ~/.assist/browser/<host>-<timestamp>.png and print its path",
			),
	).action(
		lazyAction(() => import("./browserScreenshot"), "browserScreenshot"),
	);
}
