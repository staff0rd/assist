import type { grantDecision } from "../siteGrant/grantDecision";
import { holdsAllSites } from "../siteGrant/holdsAllSites";
import { siteAccessError } from "../siteGrant/siteAccessError";
import { tabGrantDecision } from "../siteGrant/tabGrantDecision";
import type { browserApi } from "./browserApi";
import { findTargetTab } from "./findTargetTab";
import { loginContainers } from "./loginContainers";
import { openTabs } from "./openTabs";
import { probeTab } from "./probeTab";
import type {
	BrowserReply,
	BrowserRequest,
	SiteAccess,
	WindowOwner,
} from "./types";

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
	owner?: WindowOwner,
): Promise<BrowserReply> {
	const allSites = await holdsAllSites(api);
	if (owner && (await openTabs(api, owner)).length === 0)
		return {
			ok: true,
			result: { tabUrl: "", contentScript: false, noWindow: true, allSites },
		};
	const tab = await findTargetTab(api, request.url, owner);
	if ("ok" in tab) return tab;
	const siteAccess = ACCESS[(await tabGrantDecision(api, tab.url)).kind];
	const reachable =
		siteAccess === "granted" &&
		(await siteAccessError(api, tab.id, tab.url)) === undefined;
	const answer = reachable ? await probeTab(api, tab.id, request) : undefined;
	const login = await loginContainers.loginOf(tab);
	return {
		ok: true,
		result: {
			tabUrl: tab.url ?? "",
			contentScript: answer?.running === true,
			siteAccess,
			allSites,
			...(login && { login }),
		},
	};
}
