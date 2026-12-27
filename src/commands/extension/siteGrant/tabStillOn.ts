import type { browserApi } from "../browserLink/browserApi";
import { findTab } from "../browserLink/findTab";
import { grantDecision } from "./grantDecision";

type Api = NonNullable<ReturnType<typeof browserApi>>;

/** The tab's URL now, or why the command must not carry on: the user can take the tab to another site before answering. */
export async function tabStillOn(
	api: Api,
	tabId: number,
	domain: string,
): Promise<{ url: string } | { error: string }> {
	const url = (await findTab(api, tabId).catch(() => undefined))?.url;
	const { kind } = grantDecision(url, [domain]);
	if (url && (kind === "assist" || kind === "granted")) return { url };
	return {
		error: `the tab was no longer on ${domain} when the user answered, so nothing was done there; check it with \`assist browser tabs\` before running the command again`,
	};
}
