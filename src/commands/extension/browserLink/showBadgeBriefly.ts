import { injectBrowseScript } from "../siteGrant/injectBrowseScript";
import type { browserApi } from "./browserApi";
import { isActionRequest } from "./isActionRequest";
import { isAssistHost } from "./isAssistHost";
import { sendBadge } from "./sendBadge";
import { type BrowserOp, MAIN_FRAME_ID } from "./types";
import { withinMs } from "./withinMs";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const BADGE_TIMEOUT_MS = 250;

export async function showBadgeBriefly(
	api: Api,
	tab: { id: number; url?: string },
	request: { op?: BrowserOp; doing?: string },
): Promise<void> {
	const action = isActionRequest(request) ? "act" : "show";
	let expired = false;
	const show = async () => {
		if (await sendBadge(api, tab.id, action, request.doing)) return;
		if (expired || isAssistHost(tab.url)) return;
		if (await injectBrowseScript(api, tab.id, MAIN_FRAME_ID)) return;
		// why: a badge drawn this late could land in the command's own screenshot
		if (!expired) await sendBadge(api, tab.id, action, request.doing);
	};
	await withinMs(show(), BADGE_TIMEOUT_MS).catch(() => {
		expired = true;
	});
}
