import type { browserApi } from "./browserApi";
import { focusWindow } from "./focusWindow";
import { focusReturnReady } from "./focusReturnReady";

type Api = NonNullable<ReturnType<typeof browserApi>>;

/** On macOS only Firefox can bring its own window forward, and that takes keyboard focus, so it waits until the web server is ready to hand focus back. */
export async function raiseOnMac(
	api: Api,
	ws: WebSocket,
	{ id, windowId, opened }: { id: string; windowId: number; opened?: boolean },
): Promise<boolean> {
	if (!(await focusReturnReady(ws, { type: "raise", id, windowId, opened })))
		return false;
	return focusWindow(api, windowId).catch(() => false);
}
