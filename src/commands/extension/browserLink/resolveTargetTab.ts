import { siteAccessError } from "../siteGrant/siteAccessError";
import { activateTab } from "./activateTab";
import type { browserApi } from "./browserApi";
import { findTargetTab } from "./findTargetTab";
import type { BrowserReply } from "./types";
import type { RaiseWindow } from "./windowRaiser";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function resolveTargetTab(
	api: Api,
	url: string | undefined,
	raiseWindow?: RaiseWindow,
): Promise<{ id: number; url: string } | (BrowserReply & { ok: false })> {
	const tab = await findTargetTab(api, url);
	if ("ok" in tab) return tab;
	await activateTab(api, tab);
	await raiseWindow?.({ windowId: tab.windowId, switched: !tab.active });
	const error = await siteAccessError(api, tab.id, tab.url);
	if (error || !tab.url)
		return {
			ok: false,
			tabUrl: tab.url,
			error: error ?? "the target tab has no URL",
		};
	return { id: tab.id, url: tab.url };
}
