import { injectBrowseScript } from "../siteGrant/injectBrowseScript";
import type { FrameRead } from "./appendPage";
import type { browserApi } from "./browserApi";
import { frameAccess } from "./frameAccess";
import { probeTab } from "./probeTab";
import type { BrowserRequest, EmbeddedFrame, PageRead } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const UNREADABLE = { note: "not readable" };

export async function readFrame(
	api: Api,
	tabId: number,
	{ frameId, src, ref }: EmbeddedFrame,
	request: BrowserRequest & { op: "read" | "find" },
): Promise<FrameRead> {
	const { allowed, domain } = await frameAccess(api, tabId, frameId, src);
	if (domain)
		return {
			note: `domain=${JSON.stringify(domain)} not allowed; run \`assist browser read --frame ${ref}\` to ask for access`,
		};
	if (!allowed) return UNREADABLE;
	if (await injectBrowseScript(api, tabId, frameId)) return UNREADABLE;
	const wholePage =
		request.op === "read" ? { ...request, frame: undefined } : request;
	const answer = await probeTab(api, tabId, wholePage, frameId);
	return answer?.result ? { page: answer.result as PageRead } : UNREADABLE;
}
