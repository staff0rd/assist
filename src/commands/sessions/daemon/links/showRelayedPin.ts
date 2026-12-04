import { daemonLog } from "../daemonLog";
import { showPinNotification } from "../pins/showPinNotification";
import type { LinkContext } from "./LinkContext";
import { sendToLink } from "./setLinkState";
import { showRelayedPinCard } from "./showRelayedPinCard";

type Msg = Record<string, unknown>;

export function showRelayedPin(ctx: LinkContext, msg: Msg): void {
	const node = ctx.spec.name;
	const { area, requestId } = msg;
	const valid = typeof area === "string";
	if (valid && showRelayedPinCard(ctx, msg)) {
		daemonLog(
			`link ${node} ws: ${area} PIN for a session on ${node} shown in the iOS app viewing it`,
		);
		sendToLink(ctx, {
			type: "notify-pin-result",
			requestId,
			delivered: true,
			app: true,
		});
		return;
	}
	const delivered = valid && showPinNotification(msg.title, msg.message);
	daemonLog(
		`link ${node} ws: ${valid ? area : "malformed"} PIN notification for a session on ${node} ${delivered ? "shown" : "not shown"}`,
	);
	sendToLink(ctx, { type: "notify-pin-result", requestId, delivered });
}
