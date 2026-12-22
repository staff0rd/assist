import { answerConsoleRequest } from "../consoleCapture/answerConsoleRequest";
import { actInTab } from "./actInTab";
import type { browserApi } from "./browserApi";
import { captureScreenshot } from "./captureScreenshot";
import { navigateWithBadge } from "./navigateWithBadge";
import { probeReply } from "./probeReply";
import { probeTab } from "./probeTab";
import { readTab } from "./readTab";
import type { RequestHooks } from "./RequestHooks";
import { runApprovedScript } from "./runApprovedScript";
import { sendBadge } from "./sendBadge";
import type { BrowserReply, BrowserRequest } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function runPageCommand(
	api: Api,
	tab: { id: number; url: string },
	request: Exclude<BrowserRequest, { op: "tabs" | "status" }>,
	hooks: RequestHooks,
): Promise<BrowserReply> {
	if (request.op === "screenshot" || request.op === "console") {
		await sendBadge(api, tab.id, "show", request.doing);
		return request.op === "screenshot"
			? captureScreenshot(api, tab, hooks)
			: answerConsoleRequest(request, tab);
	}
	if (request.op === "navigate") return navigateWithBadge(api, tab, request);
	if (request.op === "read" || request.op === "find")
		return readTab(api, tab, request, hooks);
	if (
		request.op === "click" ||
		request.op === "type" ||
		request.op === "upload"
	)
		return actInTab(api, tab, request);
	const askTab = () => probeTab(api, tab.id, request);
	if (request.op === "run")
		return runApprovedScript(api, tab.id, tab.url, askTab, request.code);
	return probeReply(request.op, tab.url, await askTab());
}
