import { sendTo } from "../broadcast";
import { daemonLog } from "../daemonLog";
import type { Handler } from "../routed";
import { clearPinCards } from "./clearPinCards";

/** `assist <area> confirm` reports a PIN it approved, so a card still showing it in the iOS app clears. */
export const handleUnlockPinConfirmed: Handler = (client, m, d) => {
	const { area, pin } = d;
	sendTo(client, { type: "unlock-pin-confirmed-ack" });
	if (typeof area !== "string" || typeof pin !== "string") return;
	const { pins } = m.links;
	const local = pins.cards.takeSettled({ area, pin });
	clearPinCards(local);
	const relayed = pins.takeConfirmedRelayed(area, pin);
	for (const { requestId, peer } of relayed)
		sendTo(peer, { type: "relayed-pin-cleared", requestId });
	if (local.length + relayed.length === 0) return;
	daemonLog(
		`unlock-pin: ${area} unlock confirmed outside the iOS app; ${local.length} local and ${relayed.length} relayed app card(s) cleared`,
	);
};
