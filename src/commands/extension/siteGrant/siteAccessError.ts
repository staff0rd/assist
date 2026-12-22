import type { browserApi } from "../browserLink/browserApi";
import { isAssistHost } from "../browserLink/isAssistHost";
import type { RequestHooks } from "../browserLink/RequestHooks";
import { requestSiteAccess } from "./requestSiteAccess";
import { injectBrowseScript } from "./injectBrowseScript";
import { tabGrantDecision } from "./tabGrantDecision";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const ASSIST_HOSTS =
	"github.com, dev.azure.com, *.visualstudio.com, any http:// host";

export async function siteAccessError(
	api: Api,
	tabId: number,
	url: string | undefined,
	hooks: RequestHooks = {},
): Promise<string | undefined> {
	if (isAssistHost(url)) return undefined;
	const decision = await tabGrantDecision(api, url);
	if (decision.kind === "assist") return undefined;
	if (decision.kind === "unsupported")
		return `the target tab is not on an assist host (${ASSIST_HOSTS}) or an https:// site`;
	if (decision.kind === "ask") {
		const refused = await requestSiteAccess(api, decision.domain, hooks);
		if (refused) return refused;
	}
	return injectBrowseScript(api, tabId);
}
