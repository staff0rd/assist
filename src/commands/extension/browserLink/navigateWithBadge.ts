import type { browserApi } from "./browserApi";
import { navigateTab } from "./navigateTab";
import { sendBadge } from "./sendBadge";
import { showBadgeOnLandedPage } from "./showBadgeOnLandedPage";
import type { BrowserReply } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function navigateWithBadge(
	api: Api,
	tab: { id: number; url: string },
	{ to, doing }: { to: string; doing?: string },
): Promise<BrowserReply> {
	await sendBadge(api, tab.id, "show", doing);
	const reply = await navigateTab(api, tab, to);
	if (reply.ok)
		await showBadgeOnLandedPage(
			api,
			{ id: tab.id, url: reply.result.tabUrl },
			doing,
		);
	return reply;
}
