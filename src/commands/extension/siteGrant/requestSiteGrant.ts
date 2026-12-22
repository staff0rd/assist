import type { browserApi } from "../browserLink/browserApi";
import type { RequestHooks } from "../browserLink/RequestHooks";
import { reportPrompt } from "../browserLink/reportPrompt";
import { type SiteGrantOutcome } from "./settleSiteGrant";
import type { GrantSubject } from "./types";
import { askInWindow } from "./askInWindow";

type Api = NonNullable<ReturnType<typeof browserApi>>;

type Asking = { windowId?: number; outcome: Promise<SiteGrantOutcome> };

const asking = new Map<string, Asking>();

export function requestSiteGrant(
	api: Api,
	domain: string,
	subject: GrantSubject,
	hooks: RequestHooks,
): Promise<SiteGrantOutcome> {
	const key = subject === "site" ? domain : subject;
	const wants = subject === "site" ? `act on ${domain}` : "take screenshots";
	const { raiseWindow, onGrant } = hooks;
	const locate = () => {
		const windowId = asking.get(key)?.windowId;
		return windowId === undefined ? undefined : { windowId };
	};
	return reportPrompt(hooks, wants, locate, () => {
		const pending = asking.get(key);
		if (pending) return pending.outcome;
		const startedAt = Date.now();
		const outcome = askInWindow(api, domain, subject, (windowId) => {
			const state = windowId === undefined ? "unopened" : "opened";
			onGrant?.({ state, wants, ms: Date.now() - startedAt });
			const open = asking.get(key);
			if (open) open.windowId = windowId;
			if (windowId !== undefined)
				void raiseWindow?.({ windowId, switched: true }).catch(() => undefined);
		}).finally(() => asking.delete(key));
		asking.set(key, { outcome });
		return outcome;
	});
}
