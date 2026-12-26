import { actOnTabId } from "./actOnTabId";
import type { browserApi } from "./browserApi";
import { listTabs } from "./listTabs";
import { openedTabOverlay } from "./openedTabOverlay";
import { openRequestedTab } from "./openRequestedTab";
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
		return listTabs(api, owner);
	}
	if (action.action === "close" || action.action === "focus")
		return actOnTabId(api, action, { owner, raiseWindow });
	const { tab, opened, login } = await openRequestedTab(api, action, {
		owner,
		beforeOpening,
	});
	if (tab.id !== undefined) openedTabOverlay.start(api, tab.id, action.doing);
	await raiseWindow?.({ windowId: tab.windowId, switched: true, opened });
	return {
		ok: true,
		result: { tabUrl: tab.url ?? action.to, tabs: tabSummaries(tab, login) },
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
			error: `could not ${action.action === "open-login" ? "open" : action.action} the tab: ${error instanceof Error ? error.message : String(error)}`,
		};
	}
}
