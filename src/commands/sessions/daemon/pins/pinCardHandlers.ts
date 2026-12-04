import { sendTo } from "../broadcast";
import { daemonLog } from "../daemonLog";
import type { Handler } from "../routed";
import { approveSessionPin } from "./approveSessionPin";
import { handleUnlockPinConfirmed } from "./handleUnlockPinConfirmed";
import { showPinNotification } from "./showPinNotification";

const approveFromApp: Handler = async (client, m, d) => {
	const card = m.links.pins.cards.take(d.cardId);
	const approved =
		card && typeof d.pin === "string" ? await card.approve(d.pin) : false;
	sendTo(client, { type: "unlock-pin-result", cardId: d.cardId, approved });
};

const dismissFromApp: Handler = (_client, m, d) => {
	const card = m.links.pins.cards.take(d.cardId);
	if (!card) return;
	const shown = showPinNotification(card.title, card.message);
	daemonLog(
		`unlock-pin: ${card.area} PIN card dismissed in the iOS app; desktop notification ${shown ? "shown" : "not shown"}`,
	);
};

const approveRelayed: Handler = async (client, m, d) => {
	const card = m.links.pins.takeRelayedCard(d.requestId, client);
	const approved =
		card && typeof d.pin === "string"
			? await approveSessionPin(m, card.sessionId, card.area, d.pin)
			: false;
	sendTo(client, {
		type: "relayed-pin-approved",
		requestId: d.requestId,
		approved,
	});
};

export const pinCardHandlers: Record<string, Handler> = {
	"unlock-pin-approve": approveFromApp,
	"unlock-pin-dismiss": dismissFromApp,
	"relayed-pin-approve": approveRelayed,
	"unlock-pin-confirmed": handleUnlockPinConfirmed,
};
