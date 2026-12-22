import { requestSiteAccess } from "../siteGrant/requestSiteAccess";
import type { browserApi } from "./browserApi";
import { frameAccess } from "./frameAccess";
import { probeRefFrame } from "./probeRefFrame";
import { readFrame } from "./readFrame";
import type { RequestHooks } from "./RequestHooks";
import type {
	BrowserRequest,
	PageRead,
	ProbeAnswer,
	ReadRequest,
} from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function readFrameAtRef(
	api: Api,
	tabId: number,
	request: BrowserRequest & ReadRequest,
	ref: string,
	hooks: RequestHooks,
): Promise<ProbeAnswer | undefined> {
	const found = await probeRefFrame(api, tabId, request, ref);
	if (!found?.result) return found;
	const [frame] = (found.result as PageRead).frames;
	const { domain } = await frameAccess(api, tabId, frame.frameId, frame.src);
	const refused =
		domain && (await requestSiteAccess(api, { domain, tabId }, hooks));
	if (refused) return { running: true, error: refused };
	// why: readFrame checks access again, as the page may have redirected or moved to another site while the user was asked
	const embedded = await readFrame(api, tabId, frame, request);
	return "page" in embedded
		? { running: true, result: embedded.page }
		: {
				running: true,
				error: `could not read the embedded page at ${ref}: ${embedded.note}`,
			};
}
