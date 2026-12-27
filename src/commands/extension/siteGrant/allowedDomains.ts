import { coversEverySite } from "./coversEverySite";
import { grantedDomains } from "./grantedDomains";

/** The sites the user allowed in assist that Firefox still lets it reach. Firefox access alone allows none. */
export function allowedDomains(
	origins: string[],
	recorded: string[],
): string[] {
	if (coversEverySite(origins)) return recorded;
	const held = grantedDomains(origins);
	return recorded.filter((domain) =>
		held.some((site) => domain === site || domain.endsWith(`.${site}`)),
	);
}
