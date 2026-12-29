import type { browserApi } from "./browserApi";
import type { RequestHooks } from "./RequestHooks";
import { reachedFrame } from "./reachedFrame";
import type { BrowserRequest, SigninFormRequest, SigninTarget } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

/** The page that the request is to sign in to. Throws, saying why, when its embedded page cannot be reached. */
export async function signinTarget(
	api: Api,
	tabId: number,
	request: BrowserRequest & SigninFormRequest,
	hooks: RequestHooks,
): Promise<SigninTarget> {
	const { frame } = request;
	if (!frame) return { tabId };
	const reached = await reachedFrame(api, tabId, request, frame, hooks);
	if ("frameId" in reached) return { tabId, frameId: reached.frameId };
	throw new Error(
		reached.answer?.error ?? `could not reach the embedded page at ${frame}`,
	);
}
