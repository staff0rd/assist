import type { browserApi } from "./browserApi";
import { probeReply } from "./probeReply";
import { probeTab } from "./probeTab";
import { reachedFrame } from "./reachedFrame";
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
	const reached = await reachedFrame(api, tabId, request, ref, hooks);
	return "answer" in reached
		? reached.answer
		: probeTab(api, tabId, request, reached.frameId);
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
