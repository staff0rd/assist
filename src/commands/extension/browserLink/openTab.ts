import { extensionStorage } from "../sendToAssist/extensionStorage";
import type { browserApi } from "./browserApi";
import { openerTabKey } from "./openerTabKey";
import type { BrowserTab } from "./pickTargetTab";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function openTab(
	api: Api,
	url: string,
	windowId?: number,
): Promise<BrowserTab> {
	if (!api.tabs.create) throw new Error("this Firefox cannot open tabs");
	const before = await api.tabs.query({}).catch(() => []);
	const tab = await api.tabs.create(
		windowId === undefined ? { url } : { url, windowId },
	);
	const front = before.find((t) => t.active && t.windowId === tab.windowId);
	if (tab.id !== undefined && front?.id !== undefined)
		await extensionStorage("session")
			?.set({ [openerTabKey(tab.id)]: front.id })
			.catch(() => undefined);
	return tab;
}
