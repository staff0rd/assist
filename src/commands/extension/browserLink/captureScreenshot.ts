import { NEEDS_ALL_URLS } from "../siteGrant/captureAccessError";
import type { browserApi } from "./browserApi";
import { sendBadge } from "./sendBadge";
import type { BrowserReply } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const PNG_DATA_URL = "data:image/png;base64,";

export async function captureScreenshot(
	api: Api,
	tab: { id: number; url: string },
): Promise<BrowserReply> {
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
