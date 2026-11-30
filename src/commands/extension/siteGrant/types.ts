export const SITE_GRANT_TYPE = "assist-site-grant";

export const SITE_GRANTS_KEY = "siteGrants";

export type SiteGrantMessage = {
	type: typeof SITE_GRANT_TYPE;
	id: string;
	allowed: boolean;
};
