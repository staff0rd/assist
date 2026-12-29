import type { ProbeResults } from "../extension/browserLink/types";
import type { PageCapture } from "./failureScreenshot";

/** Why a page must not be captured; undefined when that can neither fail for access nor ask the user for it. */
export function captureRefusal({
	siteAccess,
	allSites,
	screenshotsFollowSite,
}: ProbeResults["status"]):
	| Extract<PageCapture, { missing: string }>
	| undefined {
	if (allSites === false)
		return {
			missing:
				"Firefox does not let the agent browser's assist extension access all websites",
		};
	if (siteAccess !== "granted")
		return {
			missing: "assist was not allowed on the page's site in the agent browser",
		};
	if (!screenshotsFollowSite)
		return {
			missing:
				"the agent browser's assist extension is too old to take one without asking, so update it with `assist browser open`",
		};
	return undefined;
}
