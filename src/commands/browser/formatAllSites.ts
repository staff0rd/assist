import type {
	BrowserIdentity,
	ProbeResults,
} from "../extension/browserLink/types";

/** Says whether Firefox lets the extension reach every site, which screenshots and allowing a site from the preview pane need. Any browser but the agent profile is mentioned only when it is missing. */
export function formatAllSites(
	browser: BrowserIdentity | undefined,
	{ allSites }: ProbeResults["status"],
): string | undefined {
	if (allSites === false)
		return "all sites: not allowed in Firefox, so screenshots fail and the user can only allow a site on the computer running it, not from the preview pane. Ask them to turn on access to all websites in the assist extension's Permissions tab in about:addons, in this profile. Each site still needs their approval";
	if (!browser?.agentProfile) return undefined;
	if (allSites === undefined)
		return "all sites: unknown, as the extension did not say whether Firefox allows it";
	return "all sites: allowed in Firefox. Each site still needs the user's approval in assist";
}
