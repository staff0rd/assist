import { actOnTabId } from "./actOnTabId";
import type { browserApi } from "./browserApi";
import { openedTabOverlay } from "./openedTabOverlay";
import { openTab } from "./openTab";
import { tabSummaries } from "./tabSummaries";
import type { BrowserReply, TabsAction } from "./types";
import type { RaiseWindow } from "./windowRaiser";

type Api = NonNullable<ReturnType<typeof browserApi>>;

async function act(
	api: Api,
	action: TabsAction & { doing?: string },
	raiseWindow?: RaiseWindow,
): Promise<BrowserReply> {
	if (action.action === "list") {
		const tabs = (await api.tabs.query({})).flatMap(tabSummaries);
		return { ok: true, result: { tabUrl: "", tabs } };
	}
	if (action.action !== "open") return actOnTabId(api, action, raiseWindow);
	const tab = await openTab(api, action.to);
	if (tab.id !== undefined) openedTabOverlay.start(api, tab.id, action.doing);
	await raiseWindow?.({ windowId: tab.windowId, switched: true });
	return {
		ok: true,
		result: { tabUrl: tab.url ?? action.to, tabs: tabSummaries(tab) },
	};
}

export async function manageTabs(
	api: Api,
	action: TabsAction & { doing?: string },
	raiseWindow?: RaiseWindow,
): Promise<BrowserReply> {
	try {
		return await act(api, action, raiseWindow);
	} catch (error) {
		return {
			ok: false,
			error: `could not ${action.action} the tab: ${error instanceof Error ? error.message : String(error)}`,
		};
	}
}
