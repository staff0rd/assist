import type { browserApi } from "./browserApi";
import { ownWindow } from "./ownWindow";
import type { BrowserTab } from "./pickTargetTab";
import type { WindowOwner } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

/** The tabs a command may use: those in the owner's window, or every tab when the command names its browser. */
export async function openTabs(
	api: Api,
	owner: WindowOwner | undefined,
): Promise<BrowserTab[]> {
	return owner ? ownWindow.tabs(api, owner) : api.tabs.query({});
}
