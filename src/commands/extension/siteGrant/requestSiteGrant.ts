import type { browserApi } from "../browserLink/browserApi";
import { SITE_GRANT_TIMEOUT_MS } from "../browserLink/types";
import type { GrantSubject } from "./types";
import {
	addSiteGrantWaiter,
	type SiteGrantOutcome,
	setSiteGrantWindow,
	settleSiteGrant,
} from "./settleSiteGrant";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const asking = new Map<string, Promise<SiteGrantOutcome>>();

async function askInWindow(
	api: Api,
	domain: string,
	subject: GrantSubject,
): Promise<SiteGrantOutcome> {
	const id = crypto.randomUUID();
	const decided = addSiteGrantWaiter(id);
	const timer = setTimeout(
		() => settleSiteGrant(id, "timeout"),
		SITE_GRANT_TIMEOUT_MS,
	);
	const page = api.runtime.getURL(
		`grant.html?${new URLSearchParams({ domain, id, for: subject })}`,
	);
	const window = await api.windows
		?.create({ url: page, type: "popup", width: 480, height: 360 })
		.catch(() => undefined);
	if (window?.id === undefined) settleSiteGrant(id, "denied");
	else setSiteGrantWindow(id, window.id);
	const outcome = await decided;
	clearTimeout(timer);
	if (window?.id !== undefined)
		await api.windows?.remove(window.id).catch(() => undefined);
	return outcome;
}

export function requestSiteGrant(
	api: Api,
	domain: string,
	subject: GrantSubject = "site",
): Promise<SiteGrantOutcome> {
	const key = subject === "site" ? domain : subject;
	const pending = asking.get(key);
	if (pending) return pending;
	const outcome = askInWindow(api, domain, subject).finally(() =>
		asking.delete(key),
	);
	asking.set(key, outcome);
	return outcome;
}
