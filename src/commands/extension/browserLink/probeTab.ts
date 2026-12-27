import type { browserApi } from "./browserApi";
import {
	BROWSER_PROBE_TYPE,
	MAIN_FRAME_ID,
	type ProbeAnswer,
	type ProbeRequest,
} from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export function probeTab(
	api: Api,
	tabId: number,
	request: ProbeRequest,
	frameId = MAIN_FRAME_ID,
): Promise<ProbeAnswer | undefined> {
	return api.tabs
		.sendMessage(tabId, { ...request, type: BROWSER_PROBE_TYPE }, { frameId })
		.then((reply) => reply as ProbeAnswer | undefined)
		.catch(() => undefined);
}
