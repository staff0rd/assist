import { resolveWebServer } from "../../shared/webServers/resolveWebServer";
import { askAgentBrowser } from "./askAgentBrowser";
import { CollectionStopError } from "./CollectionStopError";
import { DOING, FEED_URL } from "./constants";
import { startedUrl } from "./startedUrl";

type Page = { url: string; html: string };

async function snapshotTab(server: string, tabId: number): Promise<Page> {
	const url = await startedUrl(server, tabId);
	// why: a snapshot would ask the user for the site, and hand the whole command to the daemon meanwhile
	const { siteAccess } = await askAgentBrowser(server, { op: "status", url });
	if (siteAccess !== "granted")
		throw new CollectionStopError(
			"unavailable",
			`assist is not allowed on reddit.com in the agent browser; to ask the user to allow it, run \`assist browser tabs --open ${FEED_URL} --doing "Opening Reddit"\`, then \`assist browser read --url reddit.com --doing "Asking for access to Reddit"\``,
			url,
		);
	const { tabUrl, html } = await askAgentBrowser(server, {
		op: "snapshot",
		url,
		doing: DOING,
	});
	return { url: tabUrl, html };
}

/** Loads a feed page in a tab of its own in the agent browser, and closes the tab. */
export async function loadFeedPage(url: string): Promise<Page> {
	const server = resolveWebServer();
	const { tabs } = await askAgentBrowser(server, {
		op: "tabs",
		action: "open",
		to: url,
		doing: DOING,
	});
	const [tab] = tabs;
	if (!tab)
		throw new CollectionStopError(
			"unavailable",
			"the agent browser did not say which tab it opened",
		);
	try {
		return await snapshotTab(server, tab.id);
	} finally {
		await askAgentBrowser(server, {
			op: "tabs",
			action: "close",
			tabId: tab.id,
		}).catch((error: Error) =>
			console.error(`could not close the Reddit tab: ${error.message}`),
		);
	}
}
