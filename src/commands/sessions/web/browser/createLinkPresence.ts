import type {
	BrowserChoice,
	BrowserIdentity,
} from "../../../extension/browserLink/types";
import { createDisconnects } from "./createDisconnects";
import { createLinkWaiters } from "./createLinkWaiters";
import { type FirefoxState, missingBrowserError } from "./missingBrowserError";

export type LinkPresenceOptions = {
	recentLinkMs?: number;
	reconnectWaitMs?: number;
	now?: () => number;
	firefoxState?: () => Promise<FirefoxState | undefined>;
};

/** Remembers when browsers were last linked, for when the wanted one isn't. */
export function createLinkPresence({
	recentLinkMs = 90_000,
	reconnectWaitMs = 1_000,
	now = Date.now,
	firefoxState = async () => undefined,
}: LinkPresenceOptions) {
	let lastSeen = now();
	const disconnects = createDisconnects(now);
	const waiters = createLinkWaiters();

	async function missingError(
		choice: BrowserChoice,
		others: BrowserIdentity[],
	): Promise<Error> {
		const firefox = await firefoxState().catch(() => undefined);
		return missingBrowserError({
			choice,
			firefox,
			disconnectedAgoMs: disconnects.agoMs(choice),
			others,
		});
	}

	return {
		now,
		seen(): number {
			lastSeen = now();
			return lastSeen;
		},
		linked: (): void => waiters.notify(),
		disconnected(browser: BrowserIdentity): void {
			lastSeen = now();
			disconnects.record(browser);
		},
		missingError,
		/** Waits for a recently dropped browser to link again, or fails saying why it isn't. */
		async awaitLink<T>(
			choice: BrowserChoice,
			pick: () => T | undefined,
		): Promise<T> {
			const missing = () => missingError(choice, []);
			if (now() - lastSeen > recentLinkMs) throw await missing();
			return waiters.wait(pick, reconnectWaitMs, missing);
		},
	};
}
