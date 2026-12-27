import type { Command } from "commander";
import { lazyAction } from "../../shared/lazyAction";
import { withDoingOption } from "./withDoingOption";
import { withTargetOptions } from "./withTargetOptions";

export function registerBrowserTrees(command: Command): void {
	withDoingOption(
		withTargetOptions(
			command
				.command("read")
				.description(
					"Print the target tab's element tree: one line per element with its role, accessible name, ref_N id and state. On an https:// site that is not an assist host, the first request asks the user to allow assist on that domain",
				)
				.option("--interactive", "List only controls (links, buttons, fields)")
				.option(
					"--frame <ref>",
					"Print only the page embedded in the iframe with this ref, asking the user to allow assist on its site if it is listed as not allowed",
				),
		),
	).action(lazyAction(() => import("./browserRead"), "browserRead"));

	withDoingOption(
		withTargetOptions(
			command
				.command("find <query>")
				.description(
					"Print the elements whose role, accessible name, text, placeholder or aria-label contains <query>, with the same ref_N ids as `assist browser read`",
				),
		),
	).action(lazyAction(() => import("./browserFind"), "browserFind"));
}
