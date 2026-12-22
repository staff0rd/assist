import { injectBrowseScript } from "../siteGrant/injectBrowseScript";
import type { browserApi } from "./browserApi";
import { isAssistHost } from "./isAssistHost";
import { sendBadge } from "./sendBadge";
import { MAIN_FRAME_ID } from "./types";
import { withinMs } from "./withinMs";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const BADGE_TIMEOUT_MS = 250;

export async function showBadgeBriefly(
	api: Api,
	tab: { id: number; url?: string },
	doing?: string,
): Promise<void> {
	let expired = false;
	const show = async () => {
		if (await sendBadge(api, tab.id, "show", doing)) return;
		if (expired || isAssistHost(tab.url)) return;
		if (await injectBrowseScript(api, tab.id, MAIN_FRAME_ID)) return;
		// why: a badge drawn this late could land in the command's own screenshot
		if (!expired) await sendBadge(api, tab.id, "show", doing);
	};
	await withinMs(show(), BADGE_TIMEOUT_MS).catch(() => {
		expired = true;
	});
}
