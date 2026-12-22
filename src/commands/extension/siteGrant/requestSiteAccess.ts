import type { browserApi } from "../browserLink/browserApi";
import type { RequestHooks } from "../browserLink/RequestHooks";
import { requestSiteGrant } from "./requestSiteGrant";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function requestSiteAccess(
	api: Api,
	{ domain, tabId }: { domain: string; tabId: number },
	hooks: RequestHooks,
): Promise<string | undefined> {
	const outcome = await requestSiteGrant(
		api,
		{ domain, subject: "site", tabId },
		hooks,
	);
	if (outcome === "denied") return `assist was not allowed to act on ${domain}`;
	if (outcome === "timeout")
		return `nobody answered the request to let assist act on ${domain}`;
	if (outcome === "unopened")
		return `Firefox did not open the window asking to let assist act on ${domain}; run the command again to retry`;
	return undefined;
}
