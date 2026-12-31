import { daemonLog } from "../daemonLog";
import { showPinForNode } from "../pins/showPinForNode";
import type { LinkContext } from "./LinkContext";
import { linkClient, sendToLink } from "./setLinkState";
import { showRelayedPinCard } from "./showRelayedPinCard";

type Msg = Record<string, unknown>;

export function showRelayedPin(ctx: LinkContext, msg: Msg): void {
	const node = ctx.spec.name;
	const { area, requestId } = msg;
	if (typeof area === "string" && showRelayedPinCard(ctx, msg)) {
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
	showPinForNode(node, linkClient(ctx), msg);
}
