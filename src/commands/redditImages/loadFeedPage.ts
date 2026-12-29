import { resolveWebServer } from "../../shared/webServers/resolveWebServer";
import { askAgentBrowser } from "./askAgentBrowser";
import { capturePage } from "./capturePage";
import { checkFeedPage, type FeedPage } from "./checkFeedPage";
import { CollectionStopError } from "./CollectionStopError";
import { DOING, FEED_URL } from "./constants";
import { startedUrl } from "./startedUrl";

async function snapshotTab(
	server: string,
	url: string,
): Promise<{ url: string; html: string }> {
	// why: a snapshot would ask the user for the site, and hand the whole command to the daemon meanwhile
	const { siteAccess } = await askAgentBrowser(server, { op: "status", url });
	if (siteAccess !== "granted")
		throw new CollectionStopError(
			"site-access-missing",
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

async function checkTab(
	server: string,
	tabId: number,
	minSize: number,
): Promise<FeedPage> {
	let url = await startedUrl(server, tabId);
	const keepCapture = async (stop: unknown) => {
		if (stop instanceof CollectionStopError)
			stop.capture = await capturePage(server, tabId, url);
	};
	try {
		const page = await snapshotTab(server, url);
		url = page.url;
		const checked = checkFeedPage(page, minSize);
		await keepCapture(checked.stop);
		return checked;
	} catch (error) {
		await keepCapture(error);
		throw error;
	}
}

/** Loads and checks a feed page in a tab of its own in the agent browser, captures it if it stops the read, and closes the tab. */
export async function loadFeedPage(
	url: string,
	minSize: number,
): Promise<FeedPage> {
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
			"browser-unavailable",
			"the agent browser did not say which tab it opened",
		);
	try {
		return await checkTab(server, tab.id, minSize);
	} finally {
		await askAgentBrowser(server, {
			op: "tabs",
			action: "close",
			tabId: tab.id,
		}).catch(() => console.error("could not close the Reddit tab"));
	}
}
