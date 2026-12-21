import { grantDecision } from "../siteGrant/grantDecision";
import { injectBrowseScript } from "../siteGrant/injectBrowseScript";
import type { browserApi } from "./browserApi";
import { sendBadge } from "./sendBadge";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function showBadgeOnLandedPage(
	api: Api,
	tab: { id: number; url: string },
	doing?: string,
): Promise<void> {
	if (await sendBadge(api, tab.id, "show", doing)) return;
	const all = await api.permissions?.getAll().catch(() => undefined);
	if (grantDecision(tab.url, all?.origins ?? []).kind !== "granted") return;
	if (await injectBrowseScript(api, tab.id)) return;
	await sendBadge(api, tab.id, "show", doing);
}
