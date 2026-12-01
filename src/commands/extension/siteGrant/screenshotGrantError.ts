import type { browserApi } from "../browserLink/browserApi";
import { requestSiteGrant } from "./requestSiteGrant";
import { siteDomain } from "./siteDomain";
import { SCREENSHOT_ORIGIN } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function screenshotGrantError(
	api: Api,
	tabUrl: string,
): Promise<string | undefined> {
	const granted = await api.permissions
		?.contains({ origins: [SCREENSHOT_ORIGIN] })
		.catch(() => false);
	if (granted) return undefined;
	const outcome = await requestSiteGrant(
		api,
		siteDomain(new URL(tabUrl).hostname),
		"screenshots",
	);
	if (outcome === "denied") return "assist was not allowed to take screenshots";
	if (outcome === "timeout")
		return "nobody answered the request to let assist take screenshots";
	return undefined;
}
