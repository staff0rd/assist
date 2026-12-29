import { askAgentBrowser } from "./askAgentBrowser";
import { captureRefusal } from "./captureRefusal";
import { DOING } from "./constants";
import type { PageCapture } from "./failureScreenshot";
import { imageSize } from "./imageSize";

const changed: PageCapture = {
	missing: "the page changed before it could be captured",
};

function isSamePage(a: string, b: string): boolean {
	// why: Reddit drops its challenge parameters from the address without leaving the page
	const [from, to] = [new URL(a), new URL(b)];
	return from.origin === to.origin && from.pathname === to.pathname;
}

async function captureTab(
	server: string,
	tabId: number,
	pageUrl: string,
): Promise<PageCapture> {
	const { tabs } = await askAgentBrowser(server, {
		op: "tabs",
		action: "list",
	});
	const url = tabs.find(({ id }) => id === tabId)?.url;
	if (!url || !isSamePage(url, pageUrl)) return changed;
	// why: a screenshot would ask the user for a site not allowed yet, and wait for the answer
	const status = await askAgentBrowser(server, { op: "status", url });
	const refusal = captureRefusal(status);
	if (refusal) return refusal;
	const { tabUrl, png } = await askAgentBrowser(server, {
		op: "screenshot",
		url,
		doing: DOING,
	});
	if (!isSamePage(tabUrl, pageUrl)) return changed;
	const bytes = Buffer.from(png, "base64");
	return imageSize(bytes)?.extension === "png"
		? { png: bytes }
		: { missing: "the agent browser returned an unusable image" };
}

/** The visible part of the page at `pageUrl` in an open tab, or why it could not be had. Never throws and never asks for permission. */
export function capturePage(
	server: string,
	tabId: number,
	pageUrl: string,
): Promise<PageCapture> {
	return captureTab(server, tabId, pageUrl).catch(() => ({
		missing: "the agent browser could not capture the page",
	}));
}
