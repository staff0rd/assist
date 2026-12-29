import { setSiteGrantDate } from "./siteGrantDates";

/** Remembers that the user allowed the site, so it is not asked again. */
export function recordGrant(domain: string): Promise<void> {
	return setSiteGrantDate(domain, Date.now());
}
