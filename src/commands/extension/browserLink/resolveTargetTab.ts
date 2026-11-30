import { siteAccessError } from "../siteGrant/siteAccessError";
import type { browserApi } from "./browserApi";
import { pickTargetTab } from "./pickTargetTab";
import type { BrowserReply } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function resolveTargetTab(
	api: Api,
	url: string | undefined,
): Promise<{ id: number; url: string } | (BrowserReply & { ok: false })> {
	const [tabs, focused] = await Promise.all([
		api.tabs.query({}),
		api.windows?.getLastFocused().catch(() => undefined),
	]);
	const tab = pickTargetTab(tabs, focused?.id, url);
	if (!tab || tab.id === undefined)
		return {
			ok: false,
			error: url
				? `no open tab has a URL containing "${url}"`
				: "no active tab found",
		};
	const error = await siteAccessError(api, tab.id, tab.url);
	if (error || !tab.url)
		return {
			ok: false,
			tabUrl: tab.url,
			error: error ?? "the target tab has no URL",
		};
	return { id: tab.id, url: tab.url };
}
