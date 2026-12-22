import { tabGrantDecision } from "../siteGrant/tabGrantDecision";
import type { browserApi } from "./browserApi";

type Api = NonNullable<ReturnType<typeof browserApi>>;

// why: asked of the frame itself, since the iframe's src goes stale once the embedded page navigates or redirects
async function frameUrl(
	api: Api,
	tabId: number,
	frameId: number,
): Promise<string | undefined> {
	const results = await api.scripting
		?.executeScript({
			target: { tabId, frameIds: [frameId] },
			func: () =>
				/^https?:$/.test(location.protocol)
					? location.href
					: document.defaultView?.origin,
			injectImmediately: true,
		})
		.catch(() => undefined);
	const url = results?.[0]?.result;
	return typeof url === "string" ? url : undefined;
}

export async function isFrameAllowed(
	api: Api,
	tabId: number,
	frameId: number,
): Promise<boolean> {
	const url = await frameUrl(api, tabId, frameId);
	if (!url) return false;
	const { kind } = await tabGrantDecision(api, url);
	return kind === "assist" || kind === "granted";
}
