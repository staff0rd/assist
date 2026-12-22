import type { browserApi } from "../browserLink/browserApi";
import { extensionRuntime } from "../sendToAssist/extensionRuntime";
import { grantedDomains } from "./grantedDomains";
import { setSiteGrantDate } from "./siteGrantDates";
import { settleClosedGrantWindow, settleSiteGrant } from "./settleSiteGrant";
import { SITE_GRANT_TYPE, type SiteGrantMessage } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

async function forgetRevokedSites(origins: string[]): Promise<void> {
	for (const domain of grantedDomains(origins))
		await setSiteGrantDate(domain, undefined);
}

export function listenForSiteGrants(api: Api | undefined): void {
	extensionRuntime()?.onMessage.addListener((message) => {
		const grant = message as Partial<SiteGrantMessage> | undefined;
		if (grant?.type !== SITE_GRANT_TYPE || typeof grant.id !== "string")
			return undefined;
		settleSiteGrant(grant.id, grant.allowed ? "allowed" : "denied");
		return undefined;
	});
	api?.windows?.onRemoved.addListener(settleClosedGrantWindow);
	api?.permissions?.onRemoved?.addListener(
		({ origins }) => void forgetRevokedSites(origins ?? []),
	);
}
