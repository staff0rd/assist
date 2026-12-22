import { siteAccessError } from "../siteGrant/siteAccessError";
import { activateTab } from "./activateTab";
import type { browserApi } from "./browserApi";
import { findTargetTab } from "./findTargetTab";
import type { BrowserReply } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function resolveTargetTab(
	api: Api,
	url: string | undefined,
): Promise<{ id: number; url: string } | (BrowserReply & { ok: false })> {
	const tab = await findTargetTab(api, url);
	if ("ok" in tab) return tab;
	await activateTab(api, tab);
	const error = await siteAccessError(api, tab.id, tab.url);
	if (error || !tab.url)
		return {
			ok: false,
			tabUrl: tab.url,
			error: error ?? "the target tab has no URL",
		};
	return { id: tab.id, url: tab.url };
}
