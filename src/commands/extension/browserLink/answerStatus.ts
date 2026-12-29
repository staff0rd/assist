import { canScreenshot } from "../siteGrant/canScreenshot";
import { holdsAllSites } from "../siteGrant/holdsAllSites";
import { siteAccessError } from "../siteGrant/siteAccessError";
import type { browserApi } from "./browserApi";
import { findTargetTab } from "./findTargetTab";
import { loginContainers } from "./loginContainers";
import { openTabs } from "./openTabs";
import { probeTab } from "./probeTab";
import { siteAccessOf } from "./siteAccessOf";
import type { BrowserReply, BrowserRequest, WindowOwner } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function answerStatus(
	api: Api,
	request: BrowserRequest & { op: "status" },
	owner?: WindowOwner,
): Promise<BrowserReply> {
	const allSites = await holdsAllSites(api);
	const screenshots = await canScreenshot(api);
	if (owner && (await openTabs(api, owner)).length === 0)
		return {
			ok: true,
			result: {
				tabUrl: "",
				contentScript: false,
				noWindow: true,
				allSites,
				screenshots,
				signinForm: true,
				signinSteps: true,
			},
		};
	const tab = await findTargetTab(api, request.url, owner);
	if ("ok" in tab) return tab;
	const siteAccess = await siteAccessOf(api, tab.url);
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
			screenshots,
			signinForm: true,
			signinSteps: true,
			...(login && { login }),
		},
	};
}
