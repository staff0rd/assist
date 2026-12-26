import type { BrowserTab } from "./pickTargetTab";
import type { TabLogin, TabSummary } from "./types";

export function tabSummaries(tab: BrowserTab, login?: TabLogin): TabSummary[] {
	if (tab.id === undefined) return [];
	return [
		{
			id: tab.id,
			active: tab.active,
			windowId: tab.windowId,
			title: tab.title,
			url: tab.url,
			...(login && { login: login.name }),
		},
	];
}
