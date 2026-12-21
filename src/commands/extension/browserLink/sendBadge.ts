import type { browserApi } from "./browserApi";
import { BROWSER_BADGE_TYPE, type BadgeAction } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function sendBadge(
	api: Api,
	tabId: number,
	action: BadgeAction,
	doing?: string,
): Promise<boolean> {
	try {
		const reply = await api.tabs.sendMessage(tabId, {
			type: BROWSER_BADGE_TYPE,
			action,
			doing,
		});
		return reply === true;
	} catch {
		return false;
	}
}
