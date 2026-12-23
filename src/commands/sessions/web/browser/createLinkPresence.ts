import { createLinkWaiters } from "./createLinkWaiters";
import { noExtensionError } from "./noExtensionError";

export type LinkPresenceOptions = {
	recentLinkMs?: number;
	reconnectWaitMs?: number;
	now?: () => number;
	firefoxRunning?: () => Promise<boolean | undefined>;
};

/** Remembers when a browser was last linked, for when none is. */
export function createLinkPresence({
	recentLinkMs = 90_000,
	reconnectWaitMs = 1_000,
	now = Date.now,
	firefoxRunning = async () => undefined,
}: LinkPresenceOptions) {
	let lastSeen = now();
	let disconnectedAt: number | undefined;
	const waiters = createLinkWaiters<void>();
	const missingError = async (): Promise<Error> =>
		noExtensionError(
			await firefoxRunning(),
			disconnectedAt === undefined ? undefined : now() - disconnectedAt,
		);

	return {
		now,
		seen(): number {
			lastSeen = now();
			return lastSeen;
		},
		linked: (): void => waiters.notify(),
		disconnected(): void {
			lastSeen = now();
			disconnectedAt = lastSeen;
		},
		/** Waits for a recently dropped browser to link again, or fails saying why none is. */
		async awaitLink(awaitReconnect: boolean): Promise<void> {
			if (!awaitReconnect || now() - lastSeen > recentLinkMs)
				throw await missingError();
			await waiters.wait(reconnectWaitMs, missingError);
		},
	};
}
