import type { browserApi } from "../browserLink/browserApi";
import type { RequestHooks } from "../browserLink/RequestHooks";
import { askInWindow } from "./askInWindow";
import { grantWants } from "./grantWants";
import type { SiteGrantOutcome } from "./settleSiteGrant";
import type { GrantRequest } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export type SharedGrant = {
	id: string;
	windowId?: number;
	tabId: number;
	waiting: number;
	outcome: Promise<SiteGrantOutcome>;
};

export function openSharedGrant(
	api: Api,
	request: GrantRequest,
	{ onGrant, raiseWindow, beforeOpening }: RequestHooks,
): SharedGrant {
	const id = crypto.randomUUID();
	const startedAt = Date.now();
	const onWindow = (windowId: number | undefined) => {
		const state = windowId === undefined ? "unopened" : "opened";
		const ms = Date.now() - startedAt;
		onGrant?.({ state, wants: grantWants(request.domain), ms });
		grant.windowId = windowId;
		if (windowId !== undefined)
			void raiseWindow?.({ windowId, switched: true }).catch(() => undefined);
	};
	const outcome = askInWindow(api, id, request, beforeOpening, onWindow);
	const grant: SharedGrant = { id, tabId: request.tabId, waiting: 0, outcome };
	return grant;
}
