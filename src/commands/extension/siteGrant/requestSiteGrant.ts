import type { browserApi } from "../browserLink/browserApi";
import type { RequestHooks } from "../browserLink/RequestHooks";
import { reportPrompt } from "../browserLink/reportPrompt";
import { type PromptAnswer, SITE_GRANT_TIMEOUT_MS } from "../browserLink/types";
import { answerSiteGrant } from "./answerSiteGrant";
import { createGrantEnd } from "./createGrantEnd";
import { describeAsk } from "./describeAsk";
import { grantWants } from "./grantWants";
import { sharedGrants } from "./sharedGrants";
import type { SiteGrantOutcome } from "./settleSiteGrant";
import type { GrantRequest } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function requestSiteGrant(
	api: Api,
	request: GrantRequest,
	hooks: RequestHooks,
): Promise<SiteGrantOutcome> {
	const { domain, subject } = request;
	const key = subject === "site" ? domain : subject;
	const wants = grantWants(request);
	const ask = await describeAsk(api, request);

	const end = createGrantEnd(
		api,
		request.tabId,
		hooks.untilAnswered ? undefined : SITE_GRANT_TIMEOUT_MS,
	);
	const answer = async (given: PromptAnswer) => {
		if (given === "close") return end.close();
		if (given !== "allow" && given !== "deny")
			throw new Error("that answer is only for a script");
		const open = sharedGrants.get(key);
		if (!open) throw new Error("the prompt was already answered");
		await answerSiteGrant(api, open.id, request, given === "allow");
	};
	const locate = () => {
		const open = sharedGrants.get(key);
		if (open?.windowId === undefined) return undefined;
		return { windowId: open.windowId, overTabId: open.tabId };
	};
	return reportPrompt(hooks, { wants, ask, locate, answer }, () =>
		sharedGrants.join(api, key, request, hooks, end.ended),
	).finally(end.stop);
}
