import { askSignin } from "./askSignin";
import type { browserApi } from "./browserApi";
import { probeTab } from "./probeTab";
import type { RequestHooks } from "./RequestHooks";
import { runApprovedScript } from "./runApprovedScript";
import { runOnPage } from "./runOnPage";
import { sendBadge } from "./sendBadge";
import { tabTurns } from "./tabTurns";
import type { BrowserReply, BrowserRequest } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

type PageRequest = Exclude<BrowserRequest, { op: "tabs" | "status" }>;

/** Runs a command on the tab's page. Those that read or act on it stay off the tab while a sign-in is being submitted there. */
export async function runPageCommand(
	api: Api,
	tab: { id: number; url: string },
	request: PageRequest,
	hooks: RequestHooks,
): Promise<BrowserReply> {
	if (request.op === "signin-form") {
		await sendBadge(api, tab.id, "show", request.doing);
		return askSignin(api, tab, request, hooks);
	}
	if (request.op === "run") {
		const askTab = (approval: string) =>
			probeTab(api, tab.id, { ...request, approval });
		return runApprovedScript(api, tab, askTab, request, hooks);
	}
	return tabTurns.shared(tab.id, () => runOnPage(api, tab, request, hooks));
}
