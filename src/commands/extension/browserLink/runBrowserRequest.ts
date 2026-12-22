import { answerConsoleRequest } from "../consoleCapture/answerConsoleRequest";
import { answerStatus } from "./answerStatus";
import { browserApi } from "./browserApi";
import { manageTabs } from "./manageTabs";
import { resolveTargetTab } from "./resolveTargetTab";
import { runPageCommand } from "./runPageCommand";
import type { BrowserReply, BrowserRequest } from "./types";
import type { RaiseWindow } from "./windowRaiser";

export async function runBrowserRequest(
	request: BrowserRequest,
	raiseWindow?: RaiseWindow,
): Promise<BrowserReply> {
	const api = browserApi();
	if (!api) return { ok: false, error: "browser tabs API unavailable" };
	if (request.op === "console" && request.all)
		return answerConsoleRequest(request);
	if (request.op === "tabs") return manageTabs(api, request, raiseWindow);
	if (request.op === "status") return answerStatus(api, request);
	const tab = await resolveTargetTab(api, request.url, raiseWindow);
	return "ok" in tab ? tab : runPageCommand(api, tab, request);
}
