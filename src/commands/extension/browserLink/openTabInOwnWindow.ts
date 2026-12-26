import type { browserApi } from "./browserApi";
import { findLaunchTab } from "./findLaunchTab";
import { openTab } from "./openTab";
import { ownWindow } from "./ownWindow";
import type { BrowserTab } from "./pickTargetTab";
import type { WindowOwner } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

type Page = { url: string; cookieStoreId?: string };

type OwnWindowTab = { tab: BrowserTab; opened: boolean };

let last: Promise<unknown> = Promise.resolve();

async function openIn(
	api: Api,
	page: Page,
	owner: WindowOwner,
	beforeOpening?: () => Promise<void>,
): Promise<OwnWindowTab> {
	const [neighbour] = await ownWindow.tabs(api, owner);
	if (neighbour)
		return {
			tab: await openTab(api, page, neighbour.windowId),
			opened: false,
		};
	const launchTab = await findLaunchTab(api);
	if (launchTab) {
		await ownWindow.remember(owner, launchTab.windowId);
		if (page.cookieStoreId === undefined) {
			await api.tabs.update?.(launchTab.id, { url: page.url });
			return { tab: { ...launchTab, url: page.url }, opened: true };
		}
		// why: Firefox cannot move an open tab into a container
		const tab = await openTab(api, page, launchTab.windowId);
		await api.tabs.remove?.(launchTab.id);
		return { tab, opened: true };
	}
	await beforeOpening?.();
	const created = await api.windows?.create({ ...page, focused: false });
	const tab = created?.tabs?.[0];
	if (created?.id === undefined || !tab)
		throw new Error("this Firefox cannot open windows");
	await ownWindow.remember(owner, created.id);
	return { tab: { ...tab, windowId: created.id }, opened: true };
}

/** Opens a tab in the owner's window, or a new window when it has none. */
export function openTabInOwnWindow(
	api: Api,
	page: Page,
	owner: WindowOwner,
	beforeOpening?: () => Promise<void>,
): Promise<OwnWindowTab> {
	// why: two first commands at once would each open a window
	const opening = last.then(() => openIn(api, page, owner, beforeOpening));
	last = opening.catch(() => undefined);
	return opening;
}
