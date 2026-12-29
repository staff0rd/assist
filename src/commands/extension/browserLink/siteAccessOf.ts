import type { grantDecision } from "../siteGrant/grantDecision";
import { tabGrantDecision } from "../siteGrant/tabGrantDecision";
import type { browserApi } from "./browserApi";
import type { SiteAccess } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const ACCESS: Record<ReturnType<typeof grantDecision>["kind"], SiteAccess> = {
	assist: "granted",
	granted: "granted",
	ask: "not granted",
	unsupported: "unsupported",
};

/** Whether assist may act on the page at `url`. */
export const siteAccessOf = async (
	api: Api,
	url: string | undefined,
): Promise<SiteAccess> => ACCESS[(await tabGrantDecision(api, url)).kind];
