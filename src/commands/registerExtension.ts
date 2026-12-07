import type { Command } from "commander";
import { lazyAction } from "../shared/lazyAction";

export function registerExtension(program: Command): void {
	const extensionCommand = program
		.command("extension")
		.description(
			"Print the directory to load the assist browser extension from (load unpacked) and pack the Firefox xpi into ~/.assist/extension",
		)
		.option(
			"--sign",
			"Sign the extension on AMO's unlisted channel and print the .xpi to install permanently in Firefox (needs WEB_EXT_API_KEY and WEB_EXT_API_SECRET)",
		)
		.option(
			"--url",
			"Print the download URL of the latest signed Firefox build, read from the update manifest on main",
		)
		.action(async (options: { sign?: boolean; url?: boolean }) => {
			const { extension } = await import("./extension/extension");
			const { printExtensionUrl } =
				await import("./extension/printExtensionUrl");
			const { signExtension } = await import("./extension/signExtension");
			if (options.url) return printExtensionUrl();
			return options.sign ? signExtension() : extension();
		});

	extensionCommand
		.command("firefox")
		.description(
			"Run the assist extension unsigned on Firefox Developer Edition",
		)
		.command("setup")
		.description(
			"Write a Firefox Developer Edition policy that force-installs ~/.assist/extension/assist-extension.xpi with signature checks disabled (packs the xpi first if missing); without --profile, lists existing Firefox profiles",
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
