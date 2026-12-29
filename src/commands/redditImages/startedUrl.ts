import { setTimeout as sleep } from "node:timers/promises";
import { askAgentBrowser } from "./askAgentBrowser";
import { CollectionStopError } from "./CollectionStopError";

const START_TIMEOUT_MS = 15_000;
const POLL_MS = 500;

/** The address the tab went to, once it has left the blank page it opens on. */
export async function startedUrl(
	server: string,
	tabId: number,
): Promise<string> {
	const deadline = Date.now() + START_TIMEOUT_MS;
	for (;;) {
		const { tabs } = await askAgentBrowser(server, {
			op: "tabs",
			action: "list",
		});
		const url = tabs.find(({ id }) => id === tabId)?.url;
		if (url?.startsWith("https://")) return url;
		if (Date.now() >= deadline)
			throw new CollectionStopError(
				"page-not-started",
				"the Reddit page did not start loading in the agent browser",
			);
		await sleep(POLL_MS);
	}
}
