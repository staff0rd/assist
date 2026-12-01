import type { browserApi } from "./browserApi";
import type { BrowserReply } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const PNG_DATA_URL = "data:image/png;base64,";

// why: Firefox may gate captureTab behind <all_urls> rather than the site's own host permission, which assist does not request
const NEEDS_ALL_URLS =
	"Firefox would not capture the tab with only this site's permission (it wants <all_urls>, which assist does not request)";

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
	}
}
