import { daemonLog } from "../daemonLog";
import type { PinCard } from "./PinCards";
import { showPinNotification } from "./showPinNotification";

/** A card the app can no longer act on falls back to the desktop notification, so the unlock never strands. */
export function fallBackToDesktop(card: PinCard, why: string): void {
	const shown = showPinNotification(card.title, card.message);
	daemonLog(
		`unlock-pin: ${card.area} PIN card ${why}; desktop notification ${shown ? "shown" : "not shown"}`,
	);
}
