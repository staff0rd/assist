import { daemonLog } from "../daemonLog";
import { clearPinCards } from "../pins/clearPinCards";
import type { LinkContext } from "./LinkContext";
import { relayKey } from "./showRelayedPinCard";

/** A peer confirmed the unlock behind a card this node shows in the iOS app; clear it. */
export function clearRelayedPinCard(
	ctx: LinkContext,
	msg: Record<string, unknown>,
): void {
	if (typeof msg.requestId !== "string") return;
	const node = ctx.spec.name;
	const settled = ctx.deps.pins.cards.takeSettled({
		relayKey: relayKey(node, msg.requestId),
	});
	if (settled.length === 0) return;
	clearPinCards(settled);
	daemonLog(
		`link ${node} ws: PIN for a session on ${node} confirmed there; iOS app card cleared`,
	);
}
