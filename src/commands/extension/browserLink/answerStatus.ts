import { grantDecision } from "../siteGrant/grantDecision";
import { siteAccessError } from "../siteGrant/siteAccessError";
import type { browserApi } from "./browserApi";
import { findTargetTab } from "./findTargetTab";
import { probeTab } from "./probeTab";
import type { BrowserReply, BrowserRequest, SiteAccess } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const ACCESS: Record<ReturnType<typeof grantDecision>["kind"], SiteAccess> = {
	assist: "granted",
	granted: "granted",
	ask: "not granted",
	unsupported: "unsupported",
};

export async function answerStatus(
	api: Api,
	request: BrowserRequest & { op: "status" },
): Promise<BrowserReply> {
	const tab = await findTargetTab(api, request.url);
	if ("ok" in tab) return tab;
	const all = await api.permissions?.getAll().catch(() => undefined);
	const siteAccess = ACCESS[grantDecision(tab.url, all?.origins ?? []).kind];
	const reachable =
		siteAccess === "granted" &&
		(await siteAccessError(api, tab.id, tab.url)) === undefined;
	const answer = reachable ? await probeTab(api, tab.id, request) : undefined;
	return {
		ok: true,
		result: {
			tabUrl: tab.url ?? "",
			contentScript: answer?.running === true,
			siteAccess,
		},
	};
}
