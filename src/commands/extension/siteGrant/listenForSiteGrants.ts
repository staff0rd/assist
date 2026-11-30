import type { browserApi } from "../browserLink/browserApi";
import { extensionRuntime } from "../sendToAssist/extensionRuntime";
import { settleClosedGrantWindow, settleSiteGrant } from "./settleSiteGrant";
import { SITE_GRANT_TYPE, type SiteGrantMessage } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export function listenForSiteGrants(api: Api | undefined): void {
	extensionRuntime()?.onMessage.addListener((message) => {
		const grant = message as Partial<SiteGrantMessage> | undefined;
		if (grant?.type !== SITE_GRANT_TYPE || typeof grant.id !== "string")
			return undefined;
		settleSiteGrant(grant.id, grant.allowed ? "allowed" : "denied");
		return undefined;
	});
	api?.windows?.onRemoved.addListener(settleClosedGrantWindow);
}
