import type { browserApi } from "./browserApi";
import { findTab } from "./findTab";
import type { SigninPage } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

/** Throws, saying where the tab is now, unless it is still on the site the user was shown. */
export async function requireStillOn(
	api: Api,
	tabId: number,
	{ origin, host }: SigninPage,
): Promise<void> {
	const tab = await findTab(api, tabId);
	if (!tab) throw new Error("the tab closed, so nothing was filled");
	const now = new URL(tab.url || "about:blank");
	if (now.origin === origin) return;
	throw new Error(
		`the tab is no longer on ${host}${now.hostname ? ` (it is on ${now.hostname})` : ""}, so nothing was filled`,
	);
}
