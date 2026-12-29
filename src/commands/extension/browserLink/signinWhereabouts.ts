import { tabGrantDecision } from "../siteGrant/tabGrantDecision";
import type { browserApi } from "./browserApi";
import { findTab } from "./findTab";
import { frameAccess } from "./frameAccess";
import type { SigninTarget } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

/** Whether assist may still look at the page: `moved` when it is on a site it may not, `gone` when the embedded page is no longer there. */
export async function signinWhereabouts(
	api: Api,
	{ tabId, frameId }: SigninTarget,
): Promise<{ at: "page" | "gone" } | { at: "moved"; to: string }> {
	const tab = await findTab(api, tabId);
	if (!tab)
		throw new Error("the tab closed before the site answered the sign-in");
	const { kind } = await tabGrantDecision(api, tab.url);
	if (kind === "ask" || kind === "unsupported")
		return { at: "moved", to: new URL(tab.url || "about:blank").hostname };
	if (frameId === undefined) return { at: "page" };
	const { allowed, domain } = await frameAccess(api, tabId, frameId);
	if (domain) return { at: "moved", to: domain };
	return { at: allowed ? "page" : "gone" };
}
