import type { browserApi } from "../browserLink/browserApi";
import type { RequestHooks } from "../browserLink/RequestHooks";
import { reportPrompt } from "../browserLink/reportPrompt";
import { type SiteGrantOutcome } from "./settleSiteGrant";
import type { GrantRequest } from "./types";
import { askInWindow } from "./askInWindow";

type Api = NonNullable<ReturnType<typeof browserApi>>;

type Asking = {
	windowId?: number;
	tabId: number;
	outcome: Promise<SiteGrantOutcome>;
};

const asking = new Map<string, Asking>();

export function requestSiteGrant(
	api: Api,
	request: GrantRequest,
	hooks: RequestHooks,
): Promise<SiteGrantOutcome> {
	const { domain, subject, tabId } = request;
	const key = subject === "site" ? domain : subject;
	const wants = subject === "site" ? `act on ${domain}` : "take screenshots";
	const { onGrant, raiseWindow, beforeOpening } = hooks;
	const locate = () => {
		const open = asking.get(key);
		if (open?.windowId === undefined) return undefined;
		return { windowId: open.windowId, overTabId: open.tabId };
	};
	return reportPrompt(hooks, wants, locate, () => {
		const pending = asking.get(key);
		if (pending) return pending.outcome;
		const startedAt = Date.now();
		const outcome = askInWindow(api, request, beforeOpening, (windowId) => {
			const state = windowId === undefined ? "unopened" : "opened";
			onGrant?.({ state, wants, ms: Date.now() - startedAt });
			const open = asking.get(key);
			if (open) open.windowId = windowId;
			if (windowId !== undefined)
				void raiseWindow?.({ windowId, switched: true }).catch(() => undefined);
		}).finally(() => asking.delete(key));
		asking.set(key, { tabId, outcome });
		return outcome;
	});
}
