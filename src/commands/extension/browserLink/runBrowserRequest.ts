import { answerConsoleRequest } from "../consoleCapture/answerConsoleRequest";
import { answerStatus } from "./answerStatus";
import { browserApi } from "./browserApi";
import { manageTabs } from "./manageTabs";
import { navigateNewWindow } from "./navigateNewWindow";
import { openTabs } from "./openTabs";
import type { RequestHooks } from "./RequestHooks";
import { resolveTargetTab } from "./resolveTargetTab";
import { runPageCommand } from "./runPageCommand";
import type { BrowserReply, BrowserRequest } from "./types";

export async function runBrowserRequest(
	request: BrowserRequest,
	hooks: RequestHooks = {},
): Promise<BrowserReply> {
	const api = browserApi();
	if (!api) return { ok: false, error: "browser tabs API unavailable" };
	const { owner } = hooks;
	if (request.op === "console" && request.all)
		return answerConsoleRequest(
			request,
			owner && { tabs: await openTabs(api, owner) },
		);
	if (request.op === "tabs") return manageTabs(api, request, hooks);
	if (request.op === "status") return answerStatus(api, request, owner);
	if (
		request.op === "navigate" &&
		!["back", "forward"].includes(request.to) &&
		request.url === undefined &&
		owner &&
		(await openTabs(api, owner)).length === 0
	)
		return navigateNewWindow(api, request, hooks);
	const tab = await resolveTargetTab(api, request, hooks);
	return "ok" in tab ? tab : runPageCommand(api, tab, request, hooks);
}
