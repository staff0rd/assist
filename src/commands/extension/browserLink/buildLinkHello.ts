import type { browserApi } from "./browserApi";
import type { createAgentRole } from "./createAgentRole";
import { linkBrowserIdentity } from "./linkBrowserIdentity";
import type { BrowserLinkMessage } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function buildLinkHello(
	api: Api | undefined,
	lastActiveAt: () => number | undefined,
	role: ReturnType<typeof createAgentRole>,
): Promise<() => BrowserLinkMessage> {
	const browser = api ? await linkBrowserIdentity(api) : undefined;
	await role.load();
	const version = api?.runtime.getManifest().version ?? "unknown";
	return () => {
		const at = lastActiveAt();
		return {
			type: "hello",
			version,
			browser: browser && { ...browser, agentProfile: role.profile() },
			claim: role.claim(),
			activeAgoMs: at === undefined ? undefined : Date.now() - at,
		};
	};
}
