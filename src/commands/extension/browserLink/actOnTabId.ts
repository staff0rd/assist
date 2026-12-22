import type { browserApi } from "./browserApi";
import { closeTab } from "./closeTab";
import { focusTab } from "./focusTab";
import { tabSummaries } from "./tabSummaries";
import type { BrowserReply, TabsAction } from "./types";
import type { RaiseWindow } from "./windowRaiser";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function actOnTabId(
	api: Api,
	action: TabsAction & { action: "close" | "focus" },
	raiseWindow?: RaiseWindow,
): Promise<BrowserReply> {
	const openTabs = await api.tabs.query({});
	const tab = openTabs.find((t) => t.id === action.tabId);
	if (tab?.id === undefined)
		return {
			ok: false,
			error: `no open tab has id ${action.tabId}; run \`assist browser tabs\``,
		};
	const tabUrl = tab.url ?? "";
	if (action.action === "focus") {
		const focused = await focusTab(api, { ...tab, id: tab.id });
		await raiseWindow?.({ windowId: tab.windowId, switched: !tab.active });
		return { ok: true, result: { tabUrl, tabs: tabSummaries(focused) } };
	}
	await closeTab(api, { ...tab, id: tab.id }, openTabs);
	return { ok: true, result: { tabUrl, tabs: [] } };
}
