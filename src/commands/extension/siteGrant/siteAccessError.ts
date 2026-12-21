import type { browserApi } from "../browserLink/browserApi";
import { isAssistHost } from "../browserLink/isAssistHost";
import { grantDecision } from "./grantDecision";
import { requestSiteGrant } from "./requestSiteGrant";
import { injectBrowseScript } from "./injectBrowseScript";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const ASSIST_HOSTS =
	"github.com, dev.azure.com, *.visualstudio.com, any http:// host";

export async function siteAccessError(
	api: Api,
	tabId: number,
	url: string | undefined,
): Promise<string | undefined> {
	if (isAssistHost(url)) return undefined;
	const all = await api.permissions?.getAll().catch(() => undefined);
	const decision = grantDecision(url, all?.origins ?? []);
	if (decision.kind === "assist") return undefined;
	if (decision.kind === "unsupported")
		return `the target tab is not on an assist host (${ASSIST_HOSTS}) or an https:// site`;
	if (decision.kind === "ask") {
		const outcome = await requestSiteGrant(api, decision.domain);
		if (outcome === "denied")
			return `assist was not allowed to act on ${decision.domain}`;
		if (outcome === "timeout")
			return `nobody answered the request to let assist act on ${decision.domain}`;
	}
	return injectBrowseScript(api, tabId);
}
