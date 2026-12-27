import { activateTab } from "./activateTab";
import type { browserApi } from "./browserApi";
import { ownWindow } from "./ownWindow";
import type { BrowserTab } from "./pickTargetTab";
import type { AdoptWindowsMessage, BrowserReply } from "./types";
import { windowMarker } from "./windowMarker";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const RESTORE_TIMEOUT_MS = 5_000;
const POLL_MS = 200;

/** Every open tab, once Firefox has reopened all the marked windows or has had time to. */
async function reopenedTabs(
	api: Api,
	{ code, windows }: AdoptWindowsMessage,
): Promise<BrowserTab[]> {
	const deadline = Date.now() + RESTORE_TIMEOUT_MS;
	for (;;) {
		const tabs = await api.tabs.query({});
		const marked = tabs.filter(
			({ url }) => windowMarker.read(url)?.code === code,
		);
		if (marked.length >= windows || Date.now() >= deadline) return tabs;
		await new Promise((resolve) => setTimeout(resolve, POLL_MS));
	}
}

/** Gives each window that was marked before a restart back to its session, and closes the marks. */
export async function adoptMarkedWindows(
	api: Api | undefined,
	message: AdoptWindowsMessage,
): Promise<BrowserReply> {
	if (!api) return { ok: false, error: "browser tabs API unavailable" };
	const tabs = await reopenedTabs(api, message);
	for (const tab of tabs) {
		const mark = windowMarker.read(tab.url);
		if (!mark || tab.id === undefined || tab.windowId === undefined) continue;
		if (mark.code === message.code) {
			await ownWindow.remember(mark.owner, tab.windowId);
			const front = tabs.filter(
				({ windowId, url }) =>
					windowId === tab.windowId && !windowMarker.read(url),
			)[mark.front];
			if (front?.id !== undefined)
				await activateTab(api, { id: front.id, active: front.active });
		}
		await api.tabs.remove?.(tab.id);
	}
	return { ok: true, result: { tabUrl: "" } };
}
