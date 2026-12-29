import type {
	BrowserIdentity,
	ProbeResults,
} from "../extension/browserLink/types";

/** Says whether Firefox lets the agent profile reach every site, which screenshots and allowing a site from the preview pane need. */
export function formatAllSites(
	browser: BrowserIdentity | undefined,
	{ allSites }: ProbeResults["status"],
): string | undefined {
	if (!browser?.agentProfile) return undefined;
	if (allSites === undefined)
		return "all sites: unknown, as the extension did not say whether Firefox allows it";
	if (allSites)
		return "all sites: allowed in Firefox. Each site still needs the user's approval in assist";
	return "all sites: not allowed in Firefox, so screenshots fail and the user can only allow a site on the computer running it, not from the preview pane. Ask them to click Allow all sites once in this profile's assist options, which the assist toolbar button opens. Each site still needs their approval";
}
