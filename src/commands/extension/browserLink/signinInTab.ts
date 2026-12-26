import { injectBrowseScript } from "../siteGrant/injectBrowseScript";
import type { browserApi } from "./browserApi";
import { frameAccess } from "./frameAccess";
import { grantedFrameAtRef } from "./grantedFrameAtRef";
import { probeReply } from "./probeReply";
import { probeTab } from "./probeTab";
import type { RequestHooks } from "./RequestHooks";
import type {
	BrowserReply,
	BrowserRequest,
	ProbeAnswer,
	SigninRequest,
} from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

async function signinInFrame(
	api: Api,
	tabId: number,
	request: BrowserRequest & SigninRequest,
	ref: string,
	hooks: RequestHooks,
): Promise<ProbeAnswer | undefined> {
	const granted = await grantedFrameAtRef(api, tabId, request, ref, hooks);
	if ("answer" in granted) return granted.answer;
	const { frameId } = granted.frame;
	// why: checked again, as the page may have moved to another site while the user was asked
	const { allowed } = await frameAccess(api, tabId, frameId);
	const unreachable =
		!allowed || (await injectBrowseScript(api, tabId, frameId)) !== undefined;
	if (unreachable)
		return {
			running: true,
			error: `could not reach the embedded page at ${ref}`,
		};
	return probeTab(api, tabId, request, frameId);
}

/** Runs the sign-in in the tab, or in the page embedded by the iframe at `request.frame`. */
export async function signinInTab(
	api: Api,
	tab: { id: number; url: string },
	request: BrowserRequest & SigninRequest,
	hooks: RequestHooks,
): Promise<BrowserReply> {
	return probeReply(
		"signin",
		tab.url,
		request.frame
			? await signinInFrame(api, tab.id, request, request.frame, hooks)
			: await probeTab(api, tab.id, request),
	);
}
