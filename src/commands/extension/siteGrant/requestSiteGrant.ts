import type { browserApi } from "../browserLink/browserApi";
import type { RequestHooks } from "../browserLink/RequestHooks";
import { reportPrompt } from "../browserLink/reportPrompt";
import { type SiteGrantOutcome } from "./settleSiteGrant";
import type { GrantSubject } from "./types";
import { askInWindow } from "./askInWindow";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const asking = new Map<string, Promise<SiteGrantOutcome>>();

export function requestSiteGrant(
	api: Api,
	domain: string,
	subject: GrantSubject,
	{ raiseWindow, onGrant }: RequestHooks,
): Promise<SiteGrantOutcome> {
	const key = subject === "site" ? domain : subject;
	const wants = subject === "site" ? `act on ${domain}` : "take screenshots";
	return reportPrompt(onGrant, wants, () => {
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
	});
}
