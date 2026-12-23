import { noExtensionError } from "./noExtensionError";

/** Remembers when a browser was last linked, for when none is. */
export function createLinkPresence(recentLinkMs: number, now: () => number) {
	let lastSeen = now();
	let disconnectedAt: number | undefined;

	return {
		seen(): number {
			lastSeen = now();
			return lastSeen;
		},
		disconnected(): void {
			lastSeen = now();
			disconnectedAt = lastSeen;
		},
		isRecent: (): boolean => now() - lastSeen <= recentLinkMs,
		missingError: (): Error =>
			noExtensionError(
				disconnectedAt === undefined ? undefined : now() - disconnectedAt,
			),
	};
}
