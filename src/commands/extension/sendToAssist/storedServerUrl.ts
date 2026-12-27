import { extensionStorage } from "./extensionStorage";
import { normalizeServerUrl } from "./normalizeServerUrl";

export const SERVER_URL_KEY = "serverUrl";

/** The server URL saved in the extension options (or adopted from an agent claim page), if any. */
export async function storedServerUrl(): Promise<string | undefined> {
	const stored = await extensionStorage()
		?.get(SERVER_URL_KEY)
		.catch(() => undefined);
	const value = stored?.[SERVER_URL_KEY];
	return (typeof value === "string" && normalizeServerUrl(value)) || undefined;
}
