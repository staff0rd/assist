import type { browserApi } from "../browserLink/browserApi";
import type { RequestHooks } from "../browserLink/RequestHooks";
import { requestSiteGrant } from "./requestSiteGrant";
import { siteDomain } from "./siteDomain";
import { SCREENSHOT_ORIGIN } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function screenshotGrantError(
	api: Api,
	tab: { id: number; url: string },
	hooks: RequestHooks,
): Promise<string | undefined> {
	const granted = await api.permissions
		?.contains({ origins: [SCREENSHOT_ORIGIN] })
		.catch(() => false);
	if (granted) return undefined;
	const outcome = await requestSiteGrant(
		api,
		{
			domain: siteDomain(new URL(tab.url).hostname),
			subject: "screenshots",
			tabId: tab.id,
		},
		hooks,
	);
	if (outcome === "denied") return "assist was not allowed to take screenshots";
	if (outcome === "timeout")
		return "nobody answered the request to let assist take screenshots";
	if (outcome === "unopened")
		return "Firefox did not open the window asking to let assist take screenshots; run the command again to retry";
	return undefined;
}
