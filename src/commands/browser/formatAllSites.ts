import type {
	BrowserIdentity,
	ProbeResults,
} from "../extension/browserLink/types";

/** Says when the agent profile can't have sites allowed from the preview pane. Extensions that don't report the permission leave it unsaid. */
export function formatAllSites(
	browser: BrowserIdentity | undefined,
	{ allSites }: ProbeResults["status"],
): string | undefined {
	if (!browser?.agentProfile || allSites !== false) return undefined;
	return "all sites: not allowed in Firefox, so the user can only allow a site on the computer running it, not from the preview pane. Ask them to click Allow all sites once in this profile's assist options, which the assist toolbar button opens. Each site still needs their approval";
}
