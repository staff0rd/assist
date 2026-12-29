import { captureAccessError } from "../siteGrant/captureAccessError";
import type { browserApi } from "./browserApi";
import { findTargetTab } from "./findTargetTab";
import type { BrowserOp, WindowOwner } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

/** The tab a command targets, or why Firefox would refuse the command there whatever the user allows in assist. */
export async function findUsableTab(
	api: Api,
	request: { op: BrowserOp; url?: string },
	owner: WindowOwner | undefined,
): ReturnType<typeof findTargetTab> {
	const tab = await findTargetTab(api, request.url, owner);
	if ("ok" in tab || request.op !== "screenshot") return tab;
	// why: before the site prompt, whose Allow could not give a screenshot the access it needs
	const error = await captureAccessError(api);
	return error ? { ok: false, tabUrl: tab.url, error } : tab;
}
