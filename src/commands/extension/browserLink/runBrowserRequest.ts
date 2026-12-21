import { answerStatus } from "./answerStatus";
import { answerConsoleRequest } from "../consoleCapture/answerConsoleRequest";
import { browserApi } from "./browserApi";
import { captureScreenshot } from "./captureScreenshot";
import { manageTabs } from "./manageTabs";
import { navigateWithBadge } from "./navigateWithBadge";
import { probeReply } from "./probeReply";
import { resolveTargetTab } from "./resolveTargetTab";
import { runApprovedScript } from "./runApprovedScript";
import { sendBadge } from "./sendBadge";
import { settledTabUrl } from "./settledTabUrl";
import { probeTab } from "./probeTab";
import type { BrowserReply, BrowserRequest } from "./types";

export async function runBrowserRequest(
	request: BrowserRequest,
): Promise<BrowserReply> {
	const api = browserApi();
	if (!api) return { ok: false, error: "browser tabs API unavailable" };
	if (request.op === "console" && request.all)
		return answerConsoleRequest(request);
	if (request.op === "tabs") return manageTabs(api, request);
	if (request.op === "status") return answerStatus(api, request);
	const tab = await resolveTargetTab(api, request.url);
	if ("ok" in tab) return tab;
	if (request.op === "screenshot" || request.op === "console") {
		await sendBadge(api, tab.id, "show", request.doing);
		return request.op === "screenshot"
			? captureScreenshot(api, tab)
			: answerConsoleRequest(request, tab);
	}
	if (request.op === "navigate") return navigateWithBadge(api, tab, request);
	const askTab = () => probeTab(api, tab.id, request);
	if (request.op === "run")
		return runApprovedScript(api, tab.id, tab.url, askTab, request.code);
	const reply = probeReply(request.op, tab.url, await askTab());
	if (!reply.ok || (request.op !== "click" && request.op !== "type"))
		return reply;
	return {
		ok: true,
		result: { tabUrl: await settledTabUrl(api, tab.id, tab.url) },
	};
}
