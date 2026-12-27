import type { SiteGrantOutcome } from "./settleSiteGrant";

/** Why the command cannot carry on; undefined when it may. */
export function grantRefusal(
	outcome: SiteGrantOutcome,
	wants: string,
): string | undefined {
	if (outcome === "denied") return `assist was not allowed to ${wants}`;
	if (outcome === "timeout")
		return `nobody answered the request to let assist ${wants}`;
	if (outcome === "closed")
		return `the user closed the request to let assist ${wants} without answering it; do not assume an answer, and do not run the command again unless the user asks`;
	if (outcome === "tab-closed")
		return `the tab closed before the user answered the request to let assist ${wants}, so nothing was done`;
	if (outcome === "unopened")
		return `Firefox did not open the window asking to let assist ${wants}; run the command again to retry`;
	return undefined;
}
