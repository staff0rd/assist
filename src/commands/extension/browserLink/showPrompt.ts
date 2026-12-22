import { askFirefox } from "./askFirefox";
import type { browserApi } from "./browserApi";
import { findTab } from "./findTab";
import { focusTab } from "./focusTab";
import { isWindows } from "./isWindows";
import { openPrompts } from "./openPrompts";
import { raiseMarked } from "./raiseMarked";
import { sendBadge } from "./sendBadge";
import type { BrowserReply, ShowPromptMessage } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

async function selectTab(api: Api, tabId: number): Promise<number | undefined> {
	const tab = await findTab(api, tabId);
	if (tab && !tab.active) await focusTab(api, tab);
	return tab?.windowId;
}

async function focusWindow(api: Api, windowId: number): Promise<boolean> {
	if (!api.windows?.update) return false;
	await askFirefox(api.windows.update(windowId, { focused: true }));
	return true;
}

const shownReply = (shown: boolean): BrowserReply =>
	shown
		? { ok: true, result: { tabUrl: "" } }
		: { ok: false, error: "the prompt's window could not be raised" };

export async function showPrompt(
	api: Api | undefined,
	ws: WebSocket,
	{ id, prompt, raise }: ShowPromptMessage,
): Promise<BrowserReply> {
	const target = openPrompts.locate(prompt);
	if (!api || !target) return { ok: false, error: "no such prompt is open" };
	const tabId = "tabId" in target ? target.tabId : target.overTabId;
	const marker = raise && (await isWindows(api)) ? raise.marker : undefined;
	const show = (windowId: number) =>
		marker === undefined
			? focusWindow(api, windowId)
			: raiseMarked(api, ws, { id, marker, windowId });

	const selecting = askFirefox(selectTab(api, tabId));
	if ("tabId" in target) {
		const windowId = await selecting;
		if (windowId === undefined)
			return { ok: false, error: "the tab showing the prompt is gone" };
		return shownReply(await show(windowId));
	}
	// why: the page's window goes first so the prompt ends up in front of it, and the prompt matters even if that fails
	const behind = await selecting.catch(() => undefined);
	void sendBadge(api, tabId, "show", "Waiting for your approval");
	if (behind !== undefined) await show(behind).catch(() => false);
	return shownReply(await show(target.windowId));
}
