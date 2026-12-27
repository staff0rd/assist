export const SITE_GRANT_TYPE = "assist-site-grant";

export const SITE_GRANT_KEEPALIVE_TYPE = "assist-site-grant-keepalive";

export const SITE_GRANT_KEEPALIVE_MS = 10_000;

export const SITE_GRANTS_KEY = "siteGrants";

/** Set once sites that only Firefox remembered are in assist's own record. */
export const SITE_GRANTS_IMPORTED_KEY = "siteGrantsImported";

export const SCREENSHOTS_ALLOWED_KEY = "screenshotsAllowedAt";

export const SCREENSHOT_ORIGIN = "<all_urls>";

/** Where assist options offers Allow all sites. */
export const ALL_SITES_HASH = "#all-sites";

type GrantSubject = "site" | "screenshots";

export type GrantRequest = {
	domain: string;
	subject: GrantSubject;
	/** The tab the command acts on. */
	tabId: number;
};

export type SiteGrantMessage = {
	type: typeof SITE_GRANT_TYPE;
	id: string;
	allowed: boolean;
};
