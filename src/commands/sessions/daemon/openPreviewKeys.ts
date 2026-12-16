import type { Session } from "./types";

/** The previewKeys of the session's open decision previews, newest first, with
 * those still to be reopened after a restart in their places, so a daemon
 * restart can reopen each deferred command's preview in its tab position. */
export function openPreviewKeys(session: Session): string[] | undefined {
	const open = (session.openPreviewEntries ?? []).flatMap((e) =>
		e.waiter && e.previewKey !== undefined
			? [{ key: e.previewKey, rank: e.restoredRank ?? -1 }]
			: [],
	);
	const awaited = Object.entries(session.restoredPreviewRanks ?? {}).map(
		([key, rank]) => ({ key, rank }),
	);
	const keys = [...open, ...awaited]
		.sort((a, b) => a.rank - b.rank)
		.map((e) => e.key);
	return keys.length > 0 ? keys : undefined;
}
