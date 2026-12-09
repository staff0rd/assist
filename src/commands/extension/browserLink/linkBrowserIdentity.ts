import { extensionStorage } from "../sendToAssist/extensionStorage";
import type { browserApi } from "./browserApi";
import type { BrowserIdentity } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const BROWSER_ID_KEY = "browserLinkId";

async function browserId(): Promise<string> {
	const storage = extensionStorage();
	const stored = (await storage?.get(BROWSER_ID_KEY).catch(() => undefined))?.[
		BROWSER_ID_KEY
	];
	if (typeof stored === "string" && stored) return stored;
	const id = crypto.randomUUID().slice(0, 6);
	await storage?.set({ [BROWSER_ID_KEY]: id }).catch(() => undefined);
	return id;
}

async function browserName(api: Api): Promise<string> {
	const info = await api.runtime.getBrowserInfo?.().catch(() => undefined);
	return info ? `${info.name} ${info.version}` : "browser";
}

export async function linkBrowserIdentity(api: Api): Promise<BrowserIdentity> {
	const [id, name] = await Promise.all([browserId(), browserName(api)]);
	return { id, name };
}
