import { injectBrowseScript } from "../siteGrant/injectBrowseScript";
import { requestSiteAccess } from "../siteGrant/requestSiteAccess";
import { siteAccessError } from "../siteGrant/siteAccessError";
import { tabGrantDecision } from "../siteGrant/tabGrantDecision";
import { activateTab } from "./activateTab";
import type { browserApi } from "./browserApi";
import { findTargetTab } from "./findTargetTab";
import { openedTabOverlay } from "./openedTabOverlay";
import type { RequestHooks } from "./RequestHooks";
import { showBadgeBriefly } from "./showBadgeBriefly";
import type { BrowserOp, BrowserReply } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function resolveTargetTab(
	api: Api,
	request: { op: BrowserOp; url?: string; doing?: string },
	hooks: RequestHooks,
): Promise<{ id: number; url: string } | (BrowserReply & { ok: false })> {
	const tab = await findTargetTab(api, request.url, hooks.owner);
	if ("ok" in tab) return tab;
	openedTabOverlay.cancel(tab.id);
	const decision = await tabGrantDecision(api, tab.url);
	const asks = decision.kind === "ask";
	if (!asks && decision.kind !== "unsupported")
		await showBadgeBriefly(api, tab, request);
	await activateTab(api, tab);
	if (asks) {
		const refused = await requestSiteAccess(
			api,
			{ domain: decision.domain, tabId: tab.id },
			hooks,
		);
		if (refused) return { ok: false, tabUrl: tab.url, error: refused };
		await showBadgeBriefly(api, tab, request);
	}
	// why: after the permission prompt, which a raise would delay or cover, and before loading the script, which waits for the page to load
	await hooks.raiseWindow?.({ windowId: tab.windowId, switched: !tab.active });
	const error = asks
		? await injectBrowseScript(api, tab.id)
		: await siteAccessError(api, tab.id, tab.url);
	if (error || !tab.url)
		return {
			ok: false,
			tabUrl: tab.url,
			error: error ?? "the target tab has no URL",
		};
	return { id: tab.id, url: tab.url };
}
