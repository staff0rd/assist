import { extensionStorage } from "../sendToAssist/extensionStorage";
import { grantedDomains } from "./grantedDomains";
import { manifestOrigins } from "./manifestOrigins";
import { siteGrantDates } from "./siteGrantDates";
import { siteOrigin } from "./siteOrigin";
import { SITE_GRANTS_IMPORTED_KEY, SITE_GRANTS_KEY } from "./types";

/**
 * Every site the user allowed in assist, with when, or 0 when that is unknown.
 * `origins` is what Firefox grants, or undefined when it can't tell.
 */
export async function recordedSites(
	origins: string[] | undefined,
): Promise<Record<string, number>> {
	const dates = await siteGrantDates();
	const storage = extensionStorage();
	if (!origins || !storage) return dates;
	const imported = await storage
		.get(SITE_GRANTS_IMPORTED_KEY)
		.catch(() => undefined);
	if (!imported || imported[SITE_GRANTS_IMPORTED_KEY]) return dates;
	// why: older versions left some sites the user allowed only in Firefox. Read once, since Firefox can keep a site after the user removes it in assist
	const declared = manifestOrigins();
	const sites = { ...dates };
	for (const domain of grantedDomains(origins))
		if (!declared.has(siteOrigin(domain))) sites[domain] ??= 0;
	await storage.set({
		[SITE_GRANTS_KEY]: sites,
		[SITE_GRANTS_IMPORTED_KEY]: true,
	});
	return sites;
}
