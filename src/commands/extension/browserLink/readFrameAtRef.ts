import type { browserApi } from "./browserApi";
import { grantedFrameAtRef } from "./grantedFrameAtRef";
import { readFrame } from "./readFrame";
import type { RequestHooks } from "./RequestHooks";
import type { BrowserRequest, ProbeAnswer, ReadRequest } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function readFrameAtRef(
	api: Api,
	tabId: number,
	request: BrowserRequest & ReadRequest,
	ref: string,
	hooks: RequestHooks,
): Promise<ProbeAnswer | undefined> {
	const granted = await grantedFrameAtRef(api, tabId, request, ref, hooks);
	if ("answer" in granted) return granted.answer;
	// why: readFrame checks access again, as the page may have redirected or moved to another site while the user was asked
	const embedded = await readFrame(api, tabId, granted.frame, request);
	return "page" in embedded
		? { running: true, result: embedded.page }
		: {
				running: true,
				error: `could not read the embedded page at ${ref}: ${embedded.note}`,
			};
}
