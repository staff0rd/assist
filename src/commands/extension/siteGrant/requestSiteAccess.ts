import type { browserApi } from "../browserLink/browserApi";
import { requestSiteGrant } from "./requestSiteGrant";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function requestSiteAccess(
	api: Api,
	domain: string,
): Promise<string | undefined> {
	const outcome = await requestSiteGrant(api, domain);
	if (outcome === "denied") return `assist was not allowed to act on ${domain}`;
	if (outcome === "timeout")
		return `nobody answered the request to let assist act on ${domain}`;
	return undefined;
}
