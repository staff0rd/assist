import type { browserApi } from "../browserLink/browserApi";
import type { RequestHooks } from "../browserLink/RequestHooks";
import { SITE_GRANT_TIMEOUT_MS } from "../browserLink/types";
import { openGrantWindow } from "./openGrantWindow";
import {
	addSiteGrantWaiter,
	type SiteGrantOutcome,
	setSiteGrantWindow,
	settleSiteGrant,
} from "./settleSiteGrant";
import type { GrantSubject } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const asking = new Map<string, Promise<SiteGrantOutcome>>();

async function askInWindow(
	api: Api,
	domain: string,
	subject: GrantSubject,
	onWindow: (windowId: number | undefined) => void,
): Promise<SiteGrantOutcome> {
	const id = crypto.randomUUID();
	const decided = addSiteGrantWaiter(id);
	const query = new URLSearchParams({ domain, id, for: subject });
	const windowId = await openGrantWindow(
		api,
		api.runtime.getURL(`grant.html?${query}`),
	);
	onWindow(windowId);
	if (windowId === undefined) {
		settleSiteGrant(id, "unopened");
		return decided;
	}
	setSiteGrantWindow(id, windowId);
	const timer = setTimeout(
		() => settleSiteGrant(id, "timeout"),
		SITE_GRANT_TIMEOUT_MS,
	);
	const outcome = await decided;
	clearTimeout(timer);
	void api.windows?.remove(windowId).catch(() => undefined);
	return outcome;
}

export function requestSiteGrant(
	api: Api,
	domain: string,
	subject: GrantSubject,
	{ raiseWindow, onGrant }: RequestHooks,
): Promise<SiteGrantOutcome> {
	const key = subject === "site" ? domain : subject;
	const wants = subject === "site" ? `act on ${domain}` : "take screenshots";
	onGrant?.({ state: "waiting", wants });
	const pending = asking.get(key);
	if (pending) return pending;
	const startedAt = Date.now();
	const outcome = askInWindow(api, domain, subject, (windowId) => {
		const state = windowId === undefined ? "unopened" : "opened";
		onGrant?.({ state, wants, ms: Date.now() - startedAt });
		if (windowId !== undefined)
			void raiseWindow?.({ windowId, switched: true }).catch(() => undefined);
	}).finally(() => asking.delete(key));
	asking.set(key, outcome);
	return outcome;
}
