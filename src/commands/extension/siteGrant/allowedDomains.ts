import { grantedDomains } from "./grantedDomains";
import { SCREENSHOT_ORIGIN } from "./types";

const EVERY_SITE = new Set([SCREENSHOT_ORIGIN, "https://*/*"]);

// why: Firefox answers a request for an origin <all_urls> already covers with true but never stores it, so only assist's own record shows the user allowed the site
export function allowedDomains(
	origins: string[],
	recorded: string[],
): string[] {
	const coversRecorded = origins.some((origin) => EVERY_SITE.has(origin));
	return [
		...new Set([
			...grantedDomains(origins),
			...(coversRecorded ? recorded : []),
		]),
	];
}
