import { setScreenshotsAllowedAt } from "./screenshotsAllowedAt";
import { setSiteGrantDate } from "./siteGrantDates";
import type { GrantRequest } from "./types";

/** Remembers that the user allowed what was asked, so it is not asked again. */
export function recordGrant({
	domain,
	subject,
}: Pick<GrantRequest, "domain" | "subject">): Promise<void> {
	return subject === "screenshots"
		? setScreenshotsAllowedAt(Date.now())
		: setSiteGrantDate(domain, Date.now());
}
