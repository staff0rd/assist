import type { browserApi } from "./browserApi";
import { focusWindow } from "./focusWindow";
import { raisedReplies } from "./raisedReplies";
import { sendLinkMessage } from "./sendLinkMessage";

type Api = NonNullable<ReturnType<typeof browserApi>>;

const READY_TIMEOUT_MS = 5_000;

/** On macOS only Firefox can bring its own window forward, and that takes keyboard focus, so it waits until the web server is ready to hand focus back. */
export async function raiseOnMac(
	api: Api,
	ws: WebSocket,
	{ id, windowId, opened }: { id: string; windowId: number; opened?: boolean },
): Promise<boolean> {
	const ready = raisedReplies.wait(id, READY_TIMEOUT_MS);
	sendLinkMessage(ws, { type: "raise", id, windowId, opened });
	if (!(await ready)) return false;
	return focusWindow(api, windowId).catch(() => false);
}
