import type { browserApi } from "../browserLink/browserApi";
import { canAllowRemotely } from "./canAllowRemotely";
import { claimSiteGrant } from "./settleSiteGrant";
import { setSiteGrantDate } from "./siteGrantDates";
import type { GrantRequest } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

/** Settles an open grant window with an answer given outside Firefox. */
export async function answerSiteGrant(
	api: Api,
	grantId: string,
	request: GrantRequest,
	allowed: boolean,
): Promise<void> {
	if (allowed && !(await canAllowRemotely(api, request)))
		throw new Error("this has to be allowed in Firefox");
	const settle = claimSiteGrant(grantId);
	if (!settle) throw new Error("the prompt was already answered");
	if (!allowed) return settle("denied");
	await setSiteGrantDate(request.domain, Date.now()).finally(() =>
		settle("allowed"),
	);
}
