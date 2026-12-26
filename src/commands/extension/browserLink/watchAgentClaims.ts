import { agentClaimCode } from "./agentClaimCode";
import type { browserApi } from "./browserApi";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export function watchAgentClaims(
	api: Api,
	onClaim: (code: string, pageUrl: string) => void,
): void {
	const check = (url: string | undefined) => {
		const code = agentClaimCode(url);
		if (code && url) onClaim(code, url);
	};
	api.tabs.onUpdated?.addListener((_tabId, { url }) => check(url));
	// why: on a new profile's first start, the page can load before the extension is installed
	void api.tabs
		.query({})
		.then((tabs) => {
			for (const { url } of tabs) check(url);
		})
		.catch(() => undefined);
}
