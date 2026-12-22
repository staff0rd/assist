import { injectBrowseScript } from "../siteGrant/injectBrowseScript";
import type { browserApi } from "./browserApi";
import { isFrameAllowed } from "./isFrameAllowed";
import { probeTab } from "./probeTab";
import type { BrowserRequest, PageRead } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function readFrame(
	api: Api,
	tabId: number,
	frameId: number,
	request: BrowserRequest & { op: "read" },
): Promise<PageRead | undefined> {
	if (!(await isFrameAllowed(api, tabId, frameId))) return undefined;
	if (await injectBrowseScript(api, tabId, frameId)) return undefined;
	const answer = await probeTab(api, tabId, request, frameId);
	return answer?.result as PageRead | undefined;
}
