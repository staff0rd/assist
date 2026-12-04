import { type SessionClient, sendTo } from "../broadcast";
import type { PinCards } from "./PinCards";
import type { PinCardContent } from "./pinCardContent";

/** Sends the PIN to one app connection only; it never enters session state or a broadcast. */
export function sendPinCard(
	client: SessionClient,
	cards: PinCards,
	{ title, message, ...shown }: PinCardContent,
	approve: (pin: string) => Promise<boolean>,
	relayKey?: string,
): void {
	const cardId = cards.open({
		area: shown.area,
		pin: shown.pin,
		title,
		message,
		client,
		...(relayKey && { relayKey }),
		approve,
	});
	sendTo(client, { type: "unlock-pin", cardId, ...shown });
}
