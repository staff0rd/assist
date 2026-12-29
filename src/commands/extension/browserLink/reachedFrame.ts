import { injectBrowseScript } from "../siteGrant/injectBrowseScript";
import type { browserApi } from "./browserApi";
import { frameAccess } from "./frameAccess";
import { grantedFrameAtRef } from "./grantedFrameAtRef";
import type { RequestHooks } from "./RequestHooks";
import type { BrowserRequest, ProbeAnswer } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

/** The page embedded by the iframe at `ref`, granted and ready to take a command; otherwise the answer to reply with. */
export async function reachedFrame(
	api: Api,
	tabId: number,
	request: BrowserRequest,
	ref: string,
	hooks: RequestHooks,
): Promise<{ frameId: number } | { answer: ProbeAnswer | undefined }> {
	const granted = await grantedFrameAtRef(api, tabId, request, ref, hooks);
	if ("answer" in granted) return granted;
	const { frameId } = granted.frame;
	// why: checked again, as the page may have moved to another site while the user was asked
	const { allowed } = await frameAccess(api, tabId, frameId);
	const unreachable =
		!allowed || (await injectBrowseScript(api, tabId, frameId)) !== undefined;
	if (!unreachable) return { frameId };
	const error = `could not reach the embedded page at ${ref}`;
	return { answer: { running: true, error } };
}
