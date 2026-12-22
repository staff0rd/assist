import { tabGrantDecision } from "../siteGrant/tabGrantDecision";
import type { browserApi } from "./browserApi";

type Api = NonNullable<ReturnType<typeof browserApi>>;

type FrameAccess = { allowed: boolean; domain?: string };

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

export async function frameAccess(
	api: Api,
	tabId: number,
	frameId: number,
	src?: string,
): Promise<FrameAccess> {
	const url = await frameUrl(api, tabId, frameId);
	// why: Firefox hides the URL of a page it will not let assist reach, leaving the iframe's src as the only clue to its site
	const decision = await tabGrantDecision(api, url ?? src);
	if (decision.kind === "ask")
		return { allowed: false, domain: decision.domain };
	return { allowed: url !== undefined && decision.kind !== "unsupported" };
}
