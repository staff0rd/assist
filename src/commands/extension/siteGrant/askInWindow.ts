import type { browserApi } from "../browserLink/browserApi";
import { findTab } from "../browserLink/findTab";
import { openGrantWindow } from "./openGrantWindow";
import {
	addSiteGrantWaiter,
	type SiteGrantOutcome,
	setSiteGrantWindow,
	settleSiteGrant,
} from "./settleSiteGrant";
import type { GrantRequest } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function askInWindow(
	api: Api,
	id: string,
	{ domain, subject, tabId }: GrantRequest,
	beforeOpening: (() => Promise<void>) | undefined,
	onWindow: (windowId: number | undefined) => void,
): Promise<SiteGrantOutcome> {
	const decided = addSiteGrantWaiter(id);
	const tab = await findTab(api, tabId).catch(() => undefined);
	const query = new URLSearchParams({ domain, id, for: subject });
	if (tab?.title) query.set("tab", tab.title);
	await beforeOpening?.();
	const windowId = await openGrantWindow(
		api,
		api.runtime.getURL(`grant.html?${query}`),
		tab?.windowId,
	);
	onWindow(windowId);
	if (windowId === undefined) {
		settleSiteGrant(id, "unopened");
		return decided;
	}
	setSiteGrantWindow(id, windowId);
	const outcome = await decided;
	void api.windows?.remove(windowId).catch(() => undefined);
	return outcome;
}
