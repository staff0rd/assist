import { sendTo } from "../broadcast";
import type { PinCards } from "./PinCards";

/** Clears the app cards a settled unlock leaves behind; the app only learns the card id, never the PIN. */
export function clearPinCards(
	settled: ReturnType<PinCards["takeSettled"]>,
): void {
	for (const [cardId, { client }] of settled)
		sendTo(client, { type: "unlock-pin-cleared", cardId });
}
