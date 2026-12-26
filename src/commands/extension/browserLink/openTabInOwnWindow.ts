import type { browserApi } from "./browserApi";
import { findLaunchTab } from "./findLaunchTab";
import { openTab } from "./openTab";
import { ownWindow } from "./ownWindow";
import type { BrowserTab } from "./pickTargetTab";
import type { WindowOwner } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

type OwnWindowTab = { tab: BrowserTab; opened: boolean };

let last: Promise<unknown> = Promise.resolve();

async function openIn(
	api: Api,
	url: string,
	owner: WindowOwner,
	beforeOpening?: () => Promise<void>,
): Promise<OwnWindowTab> {
	const [neighbour] = await ownWindow.tabs(api, owner);
	if (neighbour)
		return {
			tab: await openTab(api, url, neighbour.windowId),
			opened: false,
		};
	const launchTab = await findLaunchTab(api);
	if (launchTab) {
		await api.tabs.update?.(launchTab.id, { url });
		await ownWindow.remember(owner, launchTab.windowId);
		return { tab: { ...launchTab, url }, opened: true };
	}
	await beforeOpening?.();
	const created = await api.windows?.create({ url, focused: false });
	const tab = created?.tabs?.[0];
	if (created?.id === undefined || !tab)
		throw new Error("this Firefox cannot open windows");
	await ownWindow.remember(owner, created.id);
	return { tab: { ...tab, windowId: created.id }, opened: true };
}

/** Opens a tab in the owner's window, or a new window when it has none. */
export function openTabInOwnWindow(
	api: Api,
	url: string,
	owner: WindowOwner,
	beforeOpening?: () => Promise<void>,
): Promise<OwnWindowTab> {
	// why: two first commands at once would each open a window
	const opening = last.then(() => openIn(api, url, owner, beforeOpening));
	last = opening.catch(() => undefined);
	return opening;
}
