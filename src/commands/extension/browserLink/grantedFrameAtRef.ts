import { requestSiteAccess } from "../siteGrant/requestSiteAccess";
import type { browserApi } from "./browserApi";
import { frameAccess } from "./frameAccess";
import { probeRefFrame } from "./probeRefFrame";
import type { RequestHooks } from "./RequestHooks";
import type {
	BrowserRequest,
	EmbeddedFrame,
	PageRead,
	ProbeAnswer,
} from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

/** The page embedded by the iframe at `ref`, once the user has granted assist its site; otherwise the answer to reply with. */
export async function grantedFrameAtRef(
	api: Api,
	tabId: number,
	request: BrowserRequest,
	ref: string,
	hooks: RequestHooks,
): Promise<{ frame: EmbeddedFrame } | { answer: ProbeAnswer | undefined }> {
	const found = await probeRefFrame(
		api,
		tabId,
		{ op: "read", frame: ref, doing: request.doing },
		ref,
	);
	if (!found?.result) return { answer: found };
	const [frame] = (found.result as PageRead).frames;
	const { domain } = await frameAccess(api, tabId, frame.frameId, frame.src);
	const refused =
		domain && (await requestSiteAccess(api, { domain, tabId }, hooks));
	if (refused) return { answer: { running: true, error: refused } };
	return { frame };
}
