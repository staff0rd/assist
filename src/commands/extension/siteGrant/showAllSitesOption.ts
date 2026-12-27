import type { browserApi } from "../browserLink/browserApi";
import { holdsAllSites } from "./holdsAllSites";
import { ALL_SITES_HASH } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

/** Opens assist options at Allow all sites when the profile lacks that permission. */
export async function showAllSitesOption(api: Api): Promise<void> {
	if ((await holdsAllSites(api)) !== false) return;
	const options = api.runtime.getURL("options.html");
	const url = `${options}${ALL_SITES_HASH}`;
	const tabs = await api.tabs.query({});
	const open = tabs.find((tab) => tab.url?.startsWith(options));
	if (open?.id === undefined) {
		// why: a session takes over the window assist browser open started, but only while its page is alone there
		await api.windows?.create({ url });
		return;
	}
	await api.tabs.update?.(open.id, { url });
	await api.tabs.update?.(open.id, { active: true });
	if (open.windowId !== undefined)
		await api.windows?.update?.(open.windowId, { focused: true });
}
