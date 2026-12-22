import { answerConsoleRequest } from "../consoleCapture/answerConsoleRequest";
import { answerStatus } from "./answerStatus";
import { browserApi } from "./browserApi";
import { manageTabs } from "./manageTabs";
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
	if (request.op === "console" && request.all)
		return answerConsoleRequest(request);
	if (request.op === "tabs") return manageTabs(api, request, hooks.raiseWindow);
	if (request.op === "status") return answerStatus(api, request);
	const tab = await resolveTargetTab(api, request.url, hooks);
	return "ok" in tab ? tab : runPageCommand(api, tab, request, hooks);
}
