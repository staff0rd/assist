import type { browserApi } from "./browserApi";
import { pickTargetTab } from "./pickTargetTab";
import type { BrowserReply } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function findTargetTab(
	api: Api,
	url: string | undefined,
): Promise<
	| { id: number; url?: string; active: boolean; windowId?: number }
	| (BrowserReply & { ok: false })
> {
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
	return {
		id: tab.id,
		url: tab.url,
		active: tab.active,
		windowId: tab.windowId,
	};
}
