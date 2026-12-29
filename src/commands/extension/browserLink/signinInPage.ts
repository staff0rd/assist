import { injectBrowseScript } from "../siteGrant/injectBrowseScript";
import type { browserApi } from "./browserApi";
import { probeTab } from "./probeTab";
import type { SigninPage, SigninStepRequest, SigninTarget } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

type WithoutOp<T> = T extends unknown ? Omit<T, "op"> : never;

/** Takes a sign-in step in the target page; undefined when the page went away before answering. */
export async function signinInPage(
	api: Api,
	{ tabId, frameId }: SigninTarget,
	step: WithoutOp<SigninStepRequest>,
): Promise<SigninPage | undefined> {
	if (step.step !== "send") {
		const unreachable = await injectBrowseScript(api, tabId, frameId);
		if (unreachable) throw new Error(unreachable);
	}
	const request = { op: "signin-step", ...step } as SigninStepRequest;
	const answer = await probeTab(api, tabId, request, frameId);
	if (answer?.error) throw new Error(answer.error);
	return answer?.result as SigninPage | undefined;
}
