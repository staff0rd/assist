import { tabGrantDecision } from "../siteGrant/tabGrantDecision";
import type { browserApi } from "./browserApi";
import { closeTab } from "./closeTab";
import { focusTab } from "./focusTab";
import { openedTabOverlay } from "./openedTabOverlay";
import { openTabs } from "./openTabs";
import type { RequestHooks } from "./RequestHooks";
import { showBadgeBriefly } from "./showBadgeBriefly";
import { tabSummaries } from "./tabSummaries";
import type { BrowserReply, TabsAction } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function actOnTabId(
	api: Api,
	action: TabsAction & { action: "close" | "focus"; doing?: string },
	{ owner, raiseWindow }: RequestHooks,
): Promise<BrowserReply> {
	const tabs = await openTabs(api, owner);
	const tab = tabs.find((t) => t.id === action.tabId);
	if (tab?.id === undefined)
		return {
			ok: false,
			error: `no open tab${owner ? " in this session's window" : ""} has id ${action.tabId}; run \`assist browser tabs\``,
		};
	openedTabOverlay.cancel(tab.id);
	const tabUrl = tab.url ?? "";
	if (action.action === "focus") {
		const { kind } = await tabGrantDecision(api, tab.url);
		if (kind === "assist" || kind === "granted")
			await showBadgeBriefly(
				api,
				{ ...tab, id: tab.id },
				{ doing: action.doing },
			);
		const focused = await focusTab(api, { ...tab, id: tab.id });
		await raiseWindow?.({ windowId: tab.windowId, switched: !tab.active });
		return { ok: true, result: { tabUrl, tabs: tabSummaries(focused) } };
	}
	await closeTab(api, { ...tab, id: tab.id }, tabs);
	return { ok: true, result: { tabUrl, tabs: [] } };
}
