import { grantDecision } from "../siteGrant/grantDecision";
import { injectBrowseScript } from "../siteGrant/injectBrowseScript";
import type { browserApi } from "./browserApi";
import { sendBadge } from "./sendBadge";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function showBadgeOnLandedPage(
	api: Api,
	tabId: number,
	url: string,
): Promise<void> {
	if (await sendBadge(api, tabId, "show")) return;
	const all = await api.permissions?.getAll().catch(() => undefined);
	if (grantDecision(url, all?.origins ?? []).kind !== "granted") return;
	if (await injectBrowseScript(api, tabId)) return;
	await sendBadge(api, tabId, "show");
}
