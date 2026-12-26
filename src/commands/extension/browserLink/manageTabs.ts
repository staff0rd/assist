import { actOnTabId } from "./actOnTabId";
import type { browserApi } from "./browserApi";
import { openedTabOverlay } from "./openedTabOverlay";
import { openTab } from "./openTab";
import { openTabInOwnWindow } from "./openTabInOwnWindow";
import { openTabs } from "./openTabs";
import type { RequestHooks } from "./RequestHooks";
import { tabSummaries } from "./tabSummaries";
import type { BrowserReply, TabsAction } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

async function act(
	api: Api,
	action: TabsAction & { doing?: string },
	{ owner, raiseWindow, beforeOpening }: RequestHooks,
): Promise<BrowserReply> {
	if (action.action === "list") {
		const tabs = (await openTabs(api, owner)).flatMap(tabSummaries);
		return { ok: true, result: { tabUrl: "", tabs } };
	}
	if (action.action !== "open")
		return actOnTabId(api, action, { owner, raiseWindow });
	const { tab, opened } = owner
		? await openTabInOwnWindow(api, action.to, owner, beforeOpening)
		: { tab: await openTab(api, action.to), opened: false };
	if (tab.id !== undefined) openedTabOverlay.start(api, tab.id, action.doing);
	await raiseWindow?.({ windowId: tab.windowId, switched: true, opened });
	return {
		ok: true,
		result: { tabUrl: tab.url ?? action.to, tabs: tabSummaries(tab) },
	};
}

export async function manageTabs(
	api: Api,
	action: TabsAction & { doing?: string },
	hooks: RequestHooks,
): Promise<BrowserReply> {
	try {
		return await act(api, action, hooks);
	} catch (error) {
		return {
			ok: false,
			error: `could not ${action.action} the tab: ${error instanceof Error ? error.message : String(error)}`,
		};
	}
}
