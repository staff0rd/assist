import { askFirefox } from "./askFirefox";
import type { browserApi } from "./browserApi";
import type { BrowserTab } from "./pickTargetTab";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function findTab(
	api: Api,
	tabId: number,
): Promise<(BrowserTab & { id: number }) | undefined> {
	const tab = (await askFirefox(api.tabs.query({}))).find(
		({ id }) => id === tabId,
	);
	return tab && { ...tab, id: tabId };
}
