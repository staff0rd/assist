import { screenshotGrantError } from "../siteGrant/screenshotGrantError";
import type { browserApi } from "./browserApi";
import type { RequestHooks } from "./RequestHooks";
import { sendBadge } from "./sendBadge";
import type { BrowserReply } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const PNG_DATA_URL = "data:image/png;base64,";

// why: Firefox only exposes captureTab once <all_urls> is granted; a site's own host permission is not enough
const NEEDS_ALL_URLS =
	"Firefox would not capture the tab without the screenshots permission (<all_urls>); allow it in the grant window or in assist options";

export async function captureScreenshot(
	api: Api,
	tab: { id: number; url: string },
	hooks: RequestHooks,
): Promise<BrowserReply> {
	const grantError = await screenshotGrantError(api, tab.url, hooks);
	if (grantError) return { ok: false, tabUrl: tab.url, error: grantError };
	const capture = api.tabs.captureTab;
	if (!capture)
		return {
			ok: false,
			tabUrl: tab.url,
			error: `${NEEDS_ALL_URLS}: tabs.captureTab is unavailable`,
		};
	await sendBadge(api, tab.id, "conceal");
	try {
		const dataUrl = await capture(tab.id, { format: "png" });
		if (!dataUrl.startsWith(PNG_DATA_URL))
			return {
				ok: false,
				tabUrl: tab.url,
				error: "Firefox returned a capture that is not a PNG",
			};
		return {
			ok: true,
			result: { tabUrl: tab.url, png: dataUrl.slice(PNG_DATA_URL.length) },
		};
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error);
		return {
			ok: false,
			tabUrl: tab.url,
			error: /permission/i.test(message)
				? `${NEEDS_ALL_URLS}: ${message}`
				: `could not capture the tab: ${message}`,
		};
	} finally {
		await sendBadge(api, tab.id, "reveal");
	}
}
