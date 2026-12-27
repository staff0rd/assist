import { grantedDomains } from "./grantedDomains";
import { coversEverySite } from "./coversEverySite";

// why: Firefox answers a request for an origin <all_urls> already covers with true but never stores it, so only assist's own record shows the user allowed the site
export function allowedDomains(
	origins: string[],
	recorded: string[],
): string[] {
	const coversRecorded = coversEverySite(origins);
	return [
		...new Set([
			...grantedDomains(origins),
			...(coversRecorded ? recorded : []),
		]),
	];
}
