import type { browserApi } from "./browserApi";
import { existingContainers } from "./existingContainers";
import { inContainerTurn } from "./inContainerTurn";
import type { BrowserTab } from "./pickTargetTab";
import { storedContainers } from "./storedContainers";
import { tabSummaries } from "./tabSummaries";
import type { BrowserReply, LoginContainer } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

async function closeTabsIn(
	api: Api,
	container: LoginContainer,
): Promise<BrowserTab[]> {
	const open = await api.tabs.query({});
	const inside = open.filter(
		({ cookieStoreId }) => cookieStoreId === container.cookieStoreId,
	);
	// why: outside macOS, Firefox quits with its last tab, before the container is deleted
	if (inside.length > 0 && inside.length === open.length)
		await api.tabs.create?.({ url: "about:blank" });
	for (const { id } of inside)
		if (id !== undefined) await api.tabs.remove?.(id);
	return inside;
}

async function remove(api: Api, id: string): Promise<BrowserTab[]> {
	const container = (await existingContainers(api)).find(
		({ cookieStoreId }) => cookieStoreId === id,
	);
	if (!api.contextualIdentities || !container)
		throw new Error(`no login has the container ${id}`);
	// why: an open page could write its site storage again after Firefox deletes it
	const closed = await closeTabsIn(api, container);
	await api.contextualIdentities.remove(id);
	await storedContainers.remove(id);
	return closed;
}

/** Deletes a login's container, with its cookies and site storage, and answers with the tabs closed to do so. */
export async function removeContainer(
	api: Api,
	cookieStoreId: string,
): Promise<BrowserReply> {
	const closed = await inContainerTurn(() => remove(api, cookieStoreId));
	return {
		ok: true,
		result: { tabUrl: "", tabs: closed.flatMap((tab) => tabSummaries(tab)) },
	};
}
