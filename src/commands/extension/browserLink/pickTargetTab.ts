export type BrowserTab = {
	id?: number;
	url?: string;
	title?: string;
	active: boolean;
	windowId?: number;
	lastAccessed?: number;
	cookieStoreId?: string;
};

function mostRecent(tabs: BrowserTab[]): BrowserTab | undefined {
	return tabs.reduce<BrowserTab | undefined>(
		(best, tab) =>
			!best || (tab.lastAccessed ?? 0) > (best.lastAccessed ?? 0) ? tab : best,
		undefined,
	);
}

function isExtensionPage(tab: BrowserTab): boolean {
	return /^(moz|chrome)-extension:/.test(tab.url ?? "");
}

export function pickTargetTab(
	allTabs: BrowserTab[],
	focusedWindowId: number | undefined,
	urlSubstring?: string,
): BrowserTab | undefined {
	const tabs = allTabs.filter((tab) => !isExtensionPage(tab));
	if (urlSubstring)
		return mostRecent(tabs.filter((tab) => tab.url?.includes(urlSubstring)));
	const active = tabs.filter((tab) => tab.active);
	return (
		active.find((tab) => tab.windowId === focusedWindowId) ?? mostRecent(active)
	);
}
