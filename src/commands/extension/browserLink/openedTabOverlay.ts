import { injectBrowseScript } from "../siteGrant/injectBrowseScript";
import { tabGrantDecision } from "../siteGrant/tabGrantDecision";
import type { browserApi } from "./browserApi";
import { sendBadge } from "./sendBadge";
import { MAIN_FRAME_ID } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const POLL_MS = 50;
const LOAD_TIMEOUT_MS = 10_000;

const pending = new Set<number>();

async function tryShow(
	api: Api,
	tab: { id: number; url?: string },
	doing: string | undefined,
	isWanted: () => boolean,
): Promise<boolean> {
	const { kind } = await tabGrantDecision(api, tab.url);
	if (kind !== "assist" && kind !== "granted") return false;
	if (!isWanted()) return false;
	if (await sendBadge(api, tab.id, "show", doing)) return true;
	if (kind !== "granted" || !isWanted()) return false;
	if (await injectBrowseScript(api, tab.id, MAIN_FRAME_ID)) return false;
	return isWanted() && sendBadge(api, tab.id, "show", doing);
}

async function showOnceAccepted(
	api: Api,
	id: number,
	doing?: string,
): Promise<void> {
	const deadline = Date.now() + LOAD_TIMEOUT_MS;
	const isWanted = () => pending.has(id) && Date.now() < deadline;
	while (isWanted()) {
		const tab = await api.tabs.get?.(id);
		if (!tab || (await tryShow(api, { id, url: tab.url }, doing, isWanted)))
			return;
		// why: a new tab reports a finished about:blank before its page starts to load
		const landed = tab.url && tab.url !== "about:blank";
		if (landed && tab.status === "complete") return;
		await new Promise<void>((resolve) => setTimeout(resolve, POLL_MS));
	}
}

export const openedTabOverlay = {
	start(api: Api, tabId: number, doing?: string): void {
		pending.add(tabId);
		void showOnceAccepted(api, tabId, doing)
			.catch(() => undefined)
			.finally(() => pending.delete(tabId));
	},
	// why: a late overlay would replace the next command's text or land in its screenshot
	cancel(tabId: number): void {
		pending.delete(tabId);
	},
};
