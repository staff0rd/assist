import type { browserApi } from "./browserApi";
import { settledTabUrl } from "./settledTabUrl";
import type { BrowserReply } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

function startNavigation(
	api: Api,
	tabId: number,
	to: string,
): Promise<unknown> | undefined {
	if (to === "back") return api.tabs.goBack?.(tabId);
	if (to === "forward") return api.tabs.goForward?.(tabId);
	return api.tabs.update?.(tabId, { url: to });
}

export async function navigateTab(
	api: Api,
	tab: { id: number; url: string },
	to: string,
): Promise<BrowserReply> {
	try {
		const started = startNavigation(api, tab.id, to);
		if (!started)
			return {
				ok: false,
				tabUrl: tab.url,
				error: "this Firefox cannot navigate tabs",
			};
		await started;
	} catch (error) {
		return {
			ok: false,
			tabUrl: tab.url,
			error: `could not navigate to ${to}: ${error instanceof Error ? error.message : String(error)}`,
		};
	}
	return {
		ok: true,
		result: { tabUrl: await settledTabUrl(api, tab.id, tab.url) },
	};
}
