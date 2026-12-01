import { actOnTabId } from "./actOnTabId";
import type { browserApi } from "./browserApi";
import { tabSummaries } from "./tabSummaries";
import type { BrowserReply, TabsAction } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

async function act(api: Api, action: TabsAction): Promise<BrowserReply> {
	if (action.action === "list") {
		const tabs = (await api.tabs.query({})).flatMap(tabSummaries);
		return { ok: true, result: { tabUrl: "", tabs } };
	}
	if (action.action !== "open") return actOnTabId(api, action);
	if (!api.tabs.create) throw new Error("this Firefox cannot open tabs");
	const tab = await api.tabs.create({ url: action.to });
	return {
		ok: true,
		result: { tabUrl: tab.url ?? action.to, tabs: tabSummaries(tab) },
	};
}

export async function manageTabs(
	api: Api,
	action: TabsAction,
): Promise<BrowserReply> {
	try {
		return await act(api, action);
	} catch (error) {
		return {
			ok: false,
			error: `could not ${action.action} the tab: ${error instanceof Error ? error.message : String(error)}`,
		};
	}
}
