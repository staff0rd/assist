import chalk from "chalk";
import { detectPlatform } from "../../../lib/detectPlatform";
import { loadConfig } from "../../../shared/loadConfig";
import { createOpRunner } from "./createOpRunner";
import { inAnyAccount } from "./inAnyAccount";
import { pickLoginItem } from "./pickLoginItem";
import { readLogin } from "./readLogin";
import { searchLoginItems } from "./searchLoginItems";
import type { signinPlace } from "./signinPlace";

type Place = Awaited<ReturnType<typeof signinPlace>>;

/** Reads `item`, or else the tab's login, or else the Login item whose website is on the page's host, from 1Password. */
export async function loginFor(
	{ host, embedded, loginItemId }: Place,
	item?: string,
) {
	const op = createOpRunner({
		platform: detectPlatform(),
		configured: loadConfig().browser.opPath,
	});
	// why: an embedded page can be another service's, such as a payment provider, so there the login's item must match its host
	const known = item ?? (embedded ? undefined : loginItemId);
	if (known) {
		const { found, account } = await inAnyAccount(op, known, (id) =>
			readLogin(op, known, id),
		);
		return { ...found, account };
	}
	const { items, searched, warnings } = await searchLoginItems(op);
	for (const warning of warnings) console.error(chalk.yellow(warning));
	const { id, account } = pickLoginItem(items, host, loginItemId, searched);
	return { ...(await readLogin(op, id, account?.id)), account };
}
