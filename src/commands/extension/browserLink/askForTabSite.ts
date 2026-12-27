import { requestSiteAccess } from "../siteGrant/requestSiteAccess";
import { tabStillOn } from "../siteGrant/tabStillOn";
import type { browserApi } from "./browserApi";
import type { RequestHooks } from "./RequestHooks";
import type { BrowserReply } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

/** Asks for the tab's site, and answers with the tab's URL once it is allowed. */
export async function askForTabSite(
	api: Api,
	tab: { id: number; url?: string },
	domain: string,
	hooks: RequestHooks,
): Promise<{ url: string } | (BrowserReply & { ok: false })> {
	const site = { domain, tabId: tab.id };
	const refused = await requestSiteAccess(api, site, hooks);
	if (refused) return { ok: false, tabUrl: tab.url, error: refused };
	const now = await tabStillOn(api, tab.id, domain);
	return "error" in now ? { ok: false, error: now.error } : now;
}
