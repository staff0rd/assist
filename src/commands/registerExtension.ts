import type { Command } from "commander";
import { lazyAction } from "../shared/lazyAction";

export function registerExtension(program: Command): void {
	const extensionCommand = program
		.command("extension")
		.description(
			"Print the directory to load the assist browser extension from (load unpacked) and pack the Firefox xpi into ~/.assist/extension",
		)
		.option(
			"--url",
			"Print the download URL of the latest signed Firefox build, read from the update manifest on main",
		)
		.action(async (options: { url?: boolean }) => {
			const { extension } = await import("./extension/extension");
			const { printExtensionUrl } =
				await import("./extension/printExtensionUrl");
			return options.url ? printExtensionUrl() : extension();
		});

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
