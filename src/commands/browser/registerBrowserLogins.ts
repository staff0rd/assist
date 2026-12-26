import type { Command } from "commander";
import { configHelp } from "../../shared/configHelp";
import { lazyAction } from "../../shared/lazyAction";
import { browserConfigHelp } from "./browserConfigHelp";
import { SERVER_OPTION } from "./withTargetOptions";

export function registerBrowserLogins(command: Command): void {
	const logins = command
		.command("logins")
		.description(
			"List the logins in `browser.logins` with when to use each and its container in the agent profile, then any other login containers there",
		);
	configHelp(
		logins,
		browserConfigHelp.filter(({ key }) =>
			["browser.logins", "browser.opPath"].includes(key),
		),
	);

	logins
		.command("list", { isDefault: true })
		.description("List the logins and their containers (the default)")
		.option(...SERVER_OPTION)
		.action(lazyAction(() => import("./login/browserLogins"), "browserLogins"));

	logins
		.command("remove <name>")
		.description(
			"Delete a login's container with its cookies and site storage, closing its tabs in every session. <name> is a login, or the ID of a container that `assist browser logins` lists. The login stays in config, and opening it again starts a new container, signed out",
		)
		.option(...SERVER_OPTION)
		.action(
			lazyAction(
				() => import("./login/browserLoginsRemove"),
				"browserLoginsRemove",
			),
		);
}
