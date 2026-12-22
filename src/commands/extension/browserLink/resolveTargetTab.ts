import { siteAccessError } from "../siteGrant/siteAccessError";
import { activateTab } from "./activateTab";
import type { browserApi } from "./browserApi";
import { findTargetTab } from "./findTargetTab";
import type { RequestHooks } from "./RequestHooks";
import type { BrowserReply } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function resolveTargetTab(
	api: Api,
	url: string | undefined,
	hooks: RequestHooks,
): Promise<{ id: number; url: string } | (BrowserReply & { ok: false })> {
	const tab = await findTargetTab(api, url);
	if ("ok" in tab) return tab;
	await activateTab(api, tab);
	const error = await siteAccessError(api, tab.id, tab.url, hooks);
	if (error || !tab.url)
		return {
			ok: false,
			tabUrl: tab.url,
			error: error ?? "the target tab has no URL",
		};
	// why: after the permission prompt, which a raise would delay or cover
	await hooks.raiseWindow?.({ windowId: tab.windowId, switched: !tab.active });
	return { id: tab.id, url: tab.url };
}
