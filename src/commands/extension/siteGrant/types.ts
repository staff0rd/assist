export const SITE_GRANT_TYPE = "assist-site-grant";

export const SITE_GRANTS_KEY = "siteGrants";

export const SCREENSHOT_ORIGIN = "<all_urls>";

export type GrantSubject = "site" | "screenshots";

export type SiteGrantMessage = {
	type: typeof SITE_GRANT_TYPE;
	id: string;
	allowed: boolean;
};
