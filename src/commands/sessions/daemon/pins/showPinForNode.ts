import { type SessionClient, sendTo } from "../broadcast";
import { daemonLog } from "../daemonLog";
import { showPinNotification } from "./showPinNotification";

/** Shows a linked node's PIN as a desktop notification here, telling that node whether it was shown. */
export function showPinForNode(
	node: string,
	peer: SessionClient,
	{ area, requestId, title, message }: Record<string, unknown>,
): void {
	const valid = typeof area === "string";
	const delivered = valid && showPinNotification(title, message);
	daemonLog(
		`link ${node} ws: ${valid ? area : "malformed"} PIN notification for a session on ${node} ${delivered ? "shown" : "not shown"}`,
	);
	sendTo(peer, { type: "notify-pin-result", requestId, delivered });
}
