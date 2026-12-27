import type { Command } from "commander";
import { lazyAction } from "../shared/lazyAction";

export function registerExtension(program: Command): void {
	const extensionCommand = program
		.command("extension")
		.description(
			"Pack the unsigned assist browser extension into ~/.assist/extension for Firefox Developer Edition, which `assist extension firefox setup` configures to install it, and print the directory it is packed from",
		)
		.action(lazyAction(() => import("./extension/extension"), "extension"));

	extensionCommand
		.command("firefox")
		.description(
			"Run the assist extension unsigned on Firefox Developer Edition",
		)
		.command("setup")
		.description(
			"Write a Firefox Developer Edition policy that installs ~/.assist/extension/assist-extension.xpi with signature checks disabled (packs the xpi first if missing); without --profile, lists existing Firefox profiles",
		)
		.option(
			"--profile <name>",
			"Make Firefox Developer Edition open this existing Firefox profile by default (backs up profiles.ini and installs.ini first; one-way — release Firefox then refuses the profile)",
		)
		.action(
			lazyAction(
				() => import("./extension/firefox/firefoxSetup"),
				"firefoxSetup",
			),
		);
}
