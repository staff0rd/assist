import {
	type BrowserIdentity,
	CONNECTED_BROWSERS_PATH,
} from "../extension/browserLink/types";
import { askWebServer } from "./askWebServer";
import { requestBrowser } from "./requestBrowser";

const GONE_STATUSES = [404, 502, 503];

export type ConnectedBrowser = {
	state: "ready" | "no tab";
	version: string;
};

type BrowserConnection = ConnectedBrowser | { state: "none" };

/** Whether the agent profile is connected and has a tab to report on. */
export async function browserConnection(
	server: string,
	agentProfile: string,
): Promise<BrowserConnection> {
	const browsers = await askWebServer<BrowserIdentity[]>(
		server,
		CONNECTED_BROWSERS_PATH,
		"browsers",
	);
	const id = browsers.find(
		(browser) => browser.agentProfile === agentProfile,
	)?.id;
	if (id === undefined) return { state: "none" };
	try {
		const reply = await requestBrowser(
			{ server, browser: id },
			{ op: "status" },
		);
		return { state: reply.ok ? "ready" : "no tab", version: reply.version };
	} catch (error) {
		// why: it can disconnect between the two requests
		if (GONE_STATUSES.includes((error as { status?: number }).status ?? 0))
			return { state: "none" };
		throw error;
	}
}
