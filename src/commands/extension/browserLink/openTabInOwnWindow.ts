import type { browserApi } from "./browserApi";
import { openTab } from "./openTab";
import { ownWindow } from "./ownWindow";
import type { BrowserTab } from "./pickTargetTab";
import type { WindowOwner } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

let last: Promise<unknown> = Promise.resolve();

async function openIn(
	api: Api,
	url: string,
	owner: WindowOwner,
): Promise<BrowserTab> {
	const [neighbour] = await ownWindow.tabs(api, owner);
	if (neighbour) return openTab(api, url, neighbour.windowId);
	const created = await api.windows?.create({ url, focused: false });
	const tab = created?.tabs?.[0];
	if (created?.id === undefined || !tab)
		throw new Error("this Firefox cannot open windows");
	await ownWindow.remember(owner, created.id);
	return { ...tab, windowId: created.id };
}

/** Opens a tab in the owner's window, or a new window when it has none. */
export function openTabInOwnWindow(
	api: Api,
	url: string,
	owner: WindowOwner,
): Promise<BrowserTab> {
	// why: two first commands at once would each open a window
	const opening = last.then(() => openIn(api, url, owner));
	last = opening.catch(() => undefined);
	return opening;
}
