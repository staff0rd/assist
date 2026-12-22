import type { browserApi } from "./browserApi";
import { isFrameAllowed } from "./isFrameAllowed";
import { locateRefFrame } from "./locateRefFrame";
import { probeReply } from "./probeReply";
import { probeTab } from "./probeTab";
import { sendBadge } from "./sendBadge";
import { settledTabUrl } from "./settledTabUrl";
import { staleRefError } from "./staleRefError";
import {
	type ActionRequest,
	type BrowserReply,
	type BrowserRequest,
	MAIN_FRAME_ID,
	type ProbeAnswer,
} from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

type Action = BrowserRequest & ActionRequest;

async function actInFrame(
	api: Api,
	tabId: number,
	request: Action,
): Promise<ProbeAnswer | undefined> {
	const { ref } = request;
	const frameId = await locateRefFrame(api, tabId, ref);
	if (frameId === MAIN_FRAME_ID) return probeTab(api, tabId, request);
	const stale: ProbeAnswer = { running: true, error: staleRefError(ref) };
	if (frameId === undefined) return stale;
	if (!(await isFrameAllowed(api, tabId, frameId)))
		return {
			running: true,
			error: `assist is not allowed to act on the embedded page ${ref} is in`,
		};
	await sendBadge(api, tabId, "show", request.doing);
	return (await probeTab(api, tabId, request, frameId)) ?? stale;
}

export async function actInTab(
	api: Api,
	tab: { id: number; url: string },
	request: Action,
): Promise<BrowserReply> {
	const reply = probeReply(
		request.op,
		tab.url,
		await actInFrame(api, tab.id, request),
	);
	if (!reply.ok) return reply;
	return {
		ok: true,
		result: { tabUrl: await settledTabUrl(api, tab.id, tab.url) },
	};
}
