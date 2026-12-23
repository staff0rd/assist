import type { browserApi } from "./browserApi";
import { manageTabs } from "./manageTabs";
import type { RequestHooks } from "./RequestHooks";
import { settledTabUrl } from "./settledTabUrl";
import type { BrowserReply } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

/** Loads a URL for a session that has no tab to load it in. */
export async function navigateNewWindow(
	api: Api,
	{ to, doing }: { to: string; doing?: string },
	hooks: RequestHooks,
): Promise<BrowserReply> {
	const reply = await manageTabs(api, { action: "open", to, doing }, hooks);
	if (!reply.ok) return reply;
	const [tab] = (reply as BrowserReply<"tabs"> & { ok: true }).result.tabs;
	return {
		ok: true,
		result: { tabUrl: tab ? await settledTabUrl(api, tab.id, to) : to },
	};
}
