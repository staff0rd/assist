import { extensionStorage } from "../sendToAssist/extensionStorage";
import { activateTab } from "./activateTab";
import type { browserApi } from "./browserApi";
import { openerTabKey } from "./openerTabKey";
import type { BrowserTab } from "./pickTargetTab";

type Api = NonNullable<ReturnType<typeof browserApi>>;

async function openerTabId(tabId: number): Promise<unknown> {
	const key = openerTabKey(tabId);
	const stored = await extensionStorage("session")
		?.get(key)
		.catch(() => undefined);
	return stored?.[key];
}

export async function closeTab(
	api: Api,
	tab: BrowserTab & { id: number },
	openTabs: BrowserTab[],
): Promise<void> {
	if (!api.tabs.remove) throw new Error("this Firefox cannot close tabs");
	if (tab.active) {
		const openerId = await openerTabId(tab.id);
		const opener = openTabs.find((t) => t.id === openerId);
		// Switching before the close stops Firefox flashing up a neighbouring tab.
		if (opener?.id !== undefined)
			await activateTab(api, { id: opener.id, active: opener.active });
	}
	await api.tabs.remove(tab.id);
}
