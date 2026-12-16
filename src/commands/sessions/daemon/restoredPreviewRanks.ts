import type { PendingDeferredCommand } from "./pendingDeferredCommandSchema";
import type { PersistedSession } from "./persistedSessionSchema";

/** The tab position each unapproved deferred command's preview held before the
 * restart, by previewKey; only those commands are re-run to reopen one. */
export function restoredPreviewRanks(
	persisted: PersistedSession,
	commands: PendingDeferredCommand[] | undefined,
): Record<string, number> | undefined {
	const reopening = new Set(
		(commands ?? []).filter((c) => !c.approved).map((c) => c.previewKey),
	);
	const ranks: Record<string, number> = {};
	(persisted.openPreviewKeys ?? [])
		.filter((key) => reopening.has(key))
		.forEach((key, rank) => {
			ranks[key] = rank;
		});
	return Object.keys(ranks).length > 0 ? ranks : undefined;
}
