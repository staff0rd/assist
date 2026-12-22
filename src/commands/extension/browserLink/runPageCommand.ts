import { answerConsoleRequest } from "../consoleCapture/answerConsoleRequest";
import type { browserApi } from "./browserApi";
import { captureScreenshot } from "./captureScreenshot";
import { navigateWithBadge } from "./navigateWithBadge";
import { probeReply } from "./probeReply";
import { probeTab } from "./probeTab";
import { runApprovedScript } from "./runApprovedScript";
import { sendBadge } from "./sendBadge";
import { settledTabUrl } from "./settledTabUrl";
import type { BrowserReply, BrowserRequest } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function runPageCommand(
	api: Api,
	tab: { id: number; url: string },
	request: Exclude<BrowserRequest, { op: "tabs" | "status" }>,
): Promise<BrowserReply> {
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
