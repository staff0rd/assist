import type { browserApi } from "../browserLink/browserApi";
import type { RequestHooks } from "../browserLink/RequestHooks";
import { grantRefusal } from "./grantRefusal";
import { grantWants } from "./grantWants";
import { holdsAllSites } from "./holdsAllSites";
import { requestSiteGrant } from "./requestSiteGrant";
import { screenshotsAllowedAt } from "./screenshotsAllowedAt";
import { siteDomain } from "./siteDomain";
import { tabStillOn } from "./tabStillOn";
import type { GrantRequest } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function screenshotGrantError(
	api: Api,
	tab: { id: number; url: string },
	hooks: RequestHooks,
): Promise<string | undefined> {
	const allowed = (await screenshotsAllowedAt()) !== undefined;
	if (allowed && (await holdsAllSites(api))) return undefined;
	const request: GrantRequest = {
		domain: siteDomain(new URL(tab.url).hostname),
		subject: "screenshots",
		tabId: tab.id,
	};
	const outcome = await requestSiteGrant(api, request, hooks);
	const refused = grantRefusal(outcome, grantWants(request));
	if (refused) return refused;
	const now = await tabStillOn(api, tab.id, request.domain);
	return "error" in now ? now.error : undefined;
}
