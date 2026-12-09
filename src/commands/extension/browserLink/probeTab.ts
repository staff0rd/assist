import type { browserApi } from "./browserApi";
import {
	BROWSER_PROBE_TYPE,
	type BrowserRequest,
	type ProbeAnswer,
} from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export function probeTab(
	api: Api,
	tabId: number,
	request: BrowserRequest,
): Promise<ProbeAnswer | undefined> {
	return api.tabs
		.sendMessage(tabId, { ...request, type: BROWSER_PROBE_TYPE })
		.then((reply) => reply as ProbeAnswer | undefined)
		.catch(() => undefined);
}
