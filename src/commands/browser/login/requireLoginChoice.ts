import { detectPlatform } from "../../../lib/detectPlatform";
import { loadConfig } from "../../../shared/loadConfig";
import type { BrowserTarget } from "../requestBrowser";
import { createOpRunner } from "../signin/createOpRunner";
import { hostMatches } from "../signin/matchLoginItems";
import { itemHosts } from "./itemHosts";

/** Throws, listing the logins, when several configured ones are for the site at `url` and neither the command nor its tab (`hasLogin`) names one. */
export async function requireLoginChoice(
	target: BrowserTarget,
	url: string,
	hasLogin: () => Promise<boolean> = async () => false,
): Promise<void> {
	const { logins = {}, opPath } = loadConfig().browser;
	const named = Object.entries(logins);
	if (target.browser !== undefined || named.length < 2) return;
	const known = await itemHosts(
		named.map(([, { item }]) => item),
		() => createOpRunner({ platform: detectPlatform(), configured: opPath }),
	);
	const { hostname } = new URL(url);
	const matches = named.filter(([, { item }]) =>
		known.get(item)?.hosts?.some((host) => hostMatches(hostname, host)),
	);
	const unread = named.filter(([, { item }]) => known.get(item)?.error);
	if (matches.length + unread.length < 2 || (await hasLogin())) return;
	if (matches.length > 1)
		throw new Error(
			[
				`${matches.length} logins are configured for ${hostname}, so nothing was opened. Choose one by its note and open the page with \`assist browser tabs --open <url> --login <name>\`:`,
				...matches.map(([name, { use }]) => `  ${name}: ${use}`),
			].join("\n"),
		);
	console.error(
		[
			`Warning: could not read from 1Password which sites these logins are for. If ${hostname} is one of them, open it with \`assist browser tabs --open <url> --login <name>\` instead:`,
			...unread.map(
				([name, { item, use }]) =>
					`  ${name}: ${use} (${known.get(item)?.error})`,
			),
		].join("\n"),
	);
}
