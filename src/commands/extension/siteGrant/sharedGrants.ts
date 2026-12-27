import type { browserApi } from "../browserLink/browserApi";
import type { RequestHooks } from "../browserLink/RequestHooks";
import type { GrantEnd } from "./createGrantEnd";
import { openSharedGrant, type SharedGrant } from "./openSharedGrant";
import { type SiteGrantOutcome, settleSiteGrant } from "./settleSiteGrant";
import type { GrantRequest } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const open = new Map<string, SharedGrant>();

function forget(key: string, id: string): void {
	if (open.get(key)?.id === id) open.delete(key);
}

/** The open grant windows, each shared by every request that wants the same. */
export const sharedGrants = {
	get: (key: string): SharedGrant | undefined => open.get(key),

	/** Waits on the shared window, which closes once every request has left it. */
	async join(
		api: Api,
		key: string,
		request: GrantRequest,
		hooks: RequestHooks,
		ended: Promise<GrantEnd>,
	): Promise<SiteGrantOutcome> {
		const grant = open.get(key) ?? openSharedGrant(api, request, hooks);
		open.set(key, grant);
		grant.waiting += 1;
		try {
			return await Promise.race([grant.outcome, ended]);
		} finally {
			grant.waiting -= 1;
			if (grant.waiting === 0) {
				// why: a request made while the window closes must open its own
				forget(key, grant.id);
				settleSiteGrant(grant.id, "closed");
			}
		}
	},
};
