import type { browserApi } from "./browserApi";
import { linkBrowserIdentity } from "./linkBrowserIdentity";
import type { BrowserLinkMessage } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

export async function buildLinkHello(
	api: Api | undefined,
	lastActiveAt: () => number | undefined,
): Promise<() => BrowserLinkMessage> {
	const browser = api ? await linkBrowserIdentity(api) : undefined;
	const version = api?.runtime.getManifest().version ?? "unknown";
	return () => {
		const at = lastActiveAt();
		return {
			type: "hello",
			version,
			browser,
			activeAgoMs: at === undefined ? undefined : Date.now() - at,
		};
	};
}
