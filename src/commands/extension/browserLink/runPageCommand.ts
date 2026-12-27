import { answerConsoleRequest } from "../consoleCapture/answerConsoleRequest";
import { actInTab } from "./actInTab";
import type { browserApi } from "./browserApi";
import { captureScreenshot } from "./captureScreenshot";
import { isActionRequest } from "./isActionRequest";
import { navigateWithBadge } from "./navigateWithBadge";
import { probeReply } from "./probeReply";
import { probeTab } from "./probeTab";
import { readTab } from "./readTab";
import type { RequestHooks } from "./RequestHooks";
import { runApprovedScript } from "./runApprovedScript";
import { sendBadge } from "./sendBadge";
import { signinInTab } from "./signinInTab";
import type { BrowserReply, BrowserRequest } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function runPageCommand(
	api: Api,
	tab: { id: number; url: string },
	request: Exclude<BrowserRequest, { op: "tabs" | "status" }>,
	hooks: RequestHooks,
): Promise<BrowserReply> {
	if (request.op === "signin") {
		await sendBadge(api, tab.id, "show", request.doing);
		return signinInTab(api, tab, request, hooks);
	}
	if (request.op === "screenshot" || request.op === "console") {
		await sendBadge(api, tab.id, "show", request.doing);
		return request.op === "screenshot"
			? captureScreenshot(api, tab, hooks)
			: answerConsoleRequest(request, { tabs: [tab], tabUrl: tab.url });
	}
	if (request.op === "navigate") return navigateWithBadge(api, tab, request);
	if (request.op === "read" || request.op === "find")
		return readTab(api, tab, request, hooks);
	if (isActionRequest(request)) return actInTab(api, tab, request);
	if (request.op === "run") {
		const askTab = (approval: string) =>
			probeTab(api, tab.id, { ...request, approval });
		return runApprovedScript(api, tab, askTab, request, hooks);
	}
	return probeReply(request.op, tab.url, await probeTab(api, tab.id, request));
}
