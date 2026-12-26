import {
	assistServerUrl,
	SERVER_URL_KEY,
} from "../sendToAssist/assistServerUrl";
import { extensionStorage } from "../sendToAssist/extensionStorage";

const LOOPBACK = new Set(["localhost", "127.0.0.1", "[::1]"]);

/** Points the extension at the web server that served an agent claim page, so the agent profile reaches this computer's web server on whatever port it runs. Only loopback origins are adopted, so a remote page can't redirect the link. */
export async function adoptClaimServer(pageUrl: string): Promise<void> {
	const { origin, hostname, protocol } = new URL(pageUrl);
	if (protocol !== "http:" || !LOOPBACK.has(hostname)) return;
	if ((await assistServerUrl()) === origin) return;
	await extensionStorage()
		?.set({ [SERVER_URL_KEY]: origin })
		.catch(() => undefined);
}
