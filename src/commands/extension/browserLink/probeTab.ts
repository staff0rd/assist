import type { browserApi } from "./browserApi";
import {
	BROWSER_PROBE_TYPE,
	type BrowserRequest,
	MAIN_FRAME_ID,
	type ProbeAnswer,
} from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export function probeTab(
	api: Api,
	tabId: number,
	request: BrowserRequest,
	frameId = MAIN_FRAME_ID,
): Promise<ProbeAnswer | undefined> {
	return api.tabs
		.sendMessage(tabId, { ...request, type: BROWSER_PROBE_TYPE }, { frameId })
		.then((reply) => reply as ProbeAnswer | undefined)
		.catch(() => undefined);
}
