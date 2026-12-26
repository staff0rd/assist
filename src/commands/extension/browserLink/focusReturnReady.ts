import { raisedReplies } from "./raisedReplies";
import { sendLinkMessage } from "./sendLinkMessage";
import type { BrowserLinkMessage } from "./types";

const READY_TIMEOUT_MS = 5_000;

type FocusTaking = Extract<BrowserLinkMessage, { type: "raise" | "opening" }>;

/** Tells the web server that Firefox is about to take keyboard focus on macOS, and says whether it is ready to hand focus back. */
export function focusReturnReady(
	ws: WebSocket,
	message: FocusTaking,
	timeoutMs = READY_TIMEOUT_MS,
): Promise<boolean> {
	const ready = raisedReplies.wait(message.id, timeoutMs);
	sendLinkMessage(ws, message);
	return ready;
}
