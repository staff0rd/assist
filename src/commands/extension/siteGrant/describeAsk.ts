import type { browserApi } from "../browserLink/browserApi";
import { findTab } from "../browserLink/findTab";
import type { PromptAsk } from "../browserLink/types";
import { canAllowRemotely } from "./canAllowRemotely";
import type { GrantRequest } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function describeAsk(
	api: Api,
	request: GrantRequest,
): Promise<PromptAsk> {
	const [tab, remote] = await Promise.all([
		findTab(api, request.tabId).catch(() => undefined),
		canAllowRemotely(api, request),
	]);
	return { domain: request.domain, tab: tab?.title, remote };
}
