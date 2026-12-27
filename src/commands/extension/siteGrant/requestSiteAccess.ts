import type { browserApi } from "../browserLink/browserApi";
import type { RequestHooks } from "../browserLink/RequestHooks";
import { grantRefusal } from "./grantRefusal";
import { grantWants } from "./grantWants";
import { requestSiteGrant } from "./requestSiteGrant";
import type { GrantRequest } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function requestSiteAccess(
	api: Api,
	{ domain, tabId }: { domain: string; tabId: number },
	hooks: RequestHooks,
): Promise<string | undefined> {
	const request: GrantRequest = { domain, subject: "site", tabId };
	const outcome = await requestSiteGrant(api, request, hooks);
	return grantRefusal(outcome, grantWants(request));
}
