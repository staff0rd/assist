import { askFirefox } from "./askFirefox";
import type { browserApi } from "./browserApi";
import { focusTab } from "./focusTab";
import { isWindows } from "./isWindows";
import { openPrompts, type PromptTarget } from "./openPrompts";
import { raiseMarked } from "./raiseMarked";
import type { BrowserReply, ShowPromptMessage } from "./types";

type Api = NonNullable<ReturnType<typeof browserApi>>;

async function windowShowing(
	api: Api,
	target: PromptTarget,
): Promise<number | undefined> {
	if ("windowId" in target) return target.windowId;
	const tab = (await api.tabs.query({})).find(({ id }) => id === target.tabId);
	if (!tab) return undefined;
	if (!tab.active) await focusTab(api, { ...tab, id: target.tabId });
	return tab.windowId;
}

async function focusWindow(api: Api, windowId: number): Promise<boolean> {
	if (!api.windows?.update) return false;
	await askFirefox(api.windows.update(windowId, { focused: true }));
	return true;
}

export async function showPrompt(
	api: Api | undefined,
	ws: WebSocket,
	{ id, prompt, raise }: ShowPromptMessage,
): Promise<BrowserReply> {
	const target = openPrompts.locate(prompt);
	if (!api || !target) return { ok: false, error: "no such prompt is open" };
	const windowId = await askFirefox(windowShowing(api, target));
	if (windowId === undefined)
		return { ok: false, error: "the tab showing the prompt is gone" };
	const shown =
		raise && (await isWindows(api))
			? await raiseMarked(api, ws, { id, marker: raise.marker, windowId })
			: await focusWindow(api, windowId);
	return shown
		? { ok: true, result: { tabUrl: "" } }
		: { ok: false, error: "the prompt's window could not be raised" };
}
