import { showAllSitesOption } from "../siteGrant/showAllSitesOption";
import type { browserApi } from "./browserApi";
import type { createAgentRole } from "./createAgentRole";

type Api = NonNullable<ReturnType<typeof browserApi>>;

/** Remembers the profile a claim was accepted for, then offers it what it still needs. */
export function agentProfileHandler(
	api: Api,
	role: ReturnType<typeof createAgentRole>,
): (profile: string) => Promise<void> {
	return async (profile) => {
		await role.remember(profile);
		await showAllSitesOption(api).catch(() => undefined);
	};
}
