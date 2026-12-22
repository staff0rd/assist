import type { browserApi } from "./browserApi";
import { BROWSER_BADGE_TYPE, type BadgeAction, MAIN_FRAME_ID } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function sendBadge(
	api: Api,
	tabId: number,
	action: BadgeAction,
	doing?: string,
): Promise<boolean> {
	try {
		const reply = await api.tabs.sendMessage(
			tabId,
			{ type: BROWSER_BADGE_TYPE, action, doing },
			{ frameId: MAIN_FRAME_ID },
		);
		return reply === true;
	} catch {
		return false;
	}
}
