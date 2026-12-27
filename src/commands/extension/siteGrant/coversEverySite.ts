import { SCREENSHOT_ORIGIN } from "./types";

const EVERY_SITE = new Set([SCREENSHOT_ORIGIN, "https://*/*"]);

export function coversEverySite(origins: string[]): boolean {
	return origins.some((origin) => EVERY_SITE.has(origin));
}
