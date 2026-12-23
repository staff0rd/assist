import type { browserApi } from "./browserApi";
import { frameAccess } from "./frameAccess";
import { glideIntoFrame } from "./glideIntoFrame";
import { isActionRequest } from "./isActionRequest";
import { locateRefFrame } from "./locateRefFrame";
import { probeTab } from "./probeTab";
import { sendBadge } from "./sendBadge";
import { staleRefError } from "./staleRefError";
import { type BrowserRequest, MAIN_FRAME_ID, type ProbeAnswer } from "./types";
import { uploadedFileName } from "./uploadedFileName";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function probeRefFrame(
	api: Api,
	tabId: number,
	request: BrowserRequest,
	ref: string,
): Promise<ProbeAnswer | undefined> {
	const frameId = await locateRefFrame(api, tabId, ref);
	if (frameId === MAIN_FRAME_ID) return probeTab(api, tabId, request);
	const stale: ProbeAnswer = { running: true, error: staleRefError(ref) };
	if (frameId === undefined) return stale;
	if (!(await frameAccess(api, tabId, frameId)).allowed)
		return {
			running: true,
			error: `assist is not allowed to act on the embedded page ${ref} is in`,
		};
	await sendBadge(api, tabId, "act", request.doing, uploadedFileName(request));
	if (isActionRequest(request))
		await glideIntoFrame(api, tabId, frameId, request);
	return (await probeTab(api, tabId, request, frameId)) ?? stale;
}
