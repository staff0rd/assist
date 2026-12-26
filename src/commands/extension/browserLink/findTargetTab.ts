import type { browserApi } from "./browserApi";
import { openTabs } from "./openTabs";
import { type BrowserTab, pickTargetTab } from "./pickTargetTab";
import type { BrowserReply, WindowOwner } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function findTargetTab(
	api: Api,
	url: string | undefined,
	owner?: WindowOwner,
): Promise<(BrowserTab & { id: number }) | (BrowserReply & { ok: false })> {
	const [tabs, focused] = await Promise.all([
		openTabs(api, owner),
		api.windows?.getLastFocused().catch(() => undefined),
	]);
	if (owner && tabs.length === 0)
		return {
			ok: false,
			error:
				"this session has no window open; open a page in one with `assist browser tabs --open <url>`",
		};
	const place = owner ? " in this session's window" : "";
	const tab = pickTargetTab(tabs, focused?.id, url);
	if (!tab || tab.id === undefined)
		return {
			ok: false,
			error: url
				? `no open tab${place} has a URL containing "${url}"`
				: `no active tab found${place}`,
		};
	return {
		id: tab.id,
		url: tab.url,
		active: tab.active,
		windowId: tab.windowId,
		cookieStoreId: tab.cookieStoreId,
	};
}
