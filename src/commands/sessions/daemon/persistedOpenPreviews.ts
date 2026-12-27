import type { PersistedOpenPreview } from "./persistedOpenPreviewSchema";
import type { Session } from "./types";

type Ranked = { item: PersistedOpenPreview; rank: number };

/** The session's open previews to persist, newest first, with those still to be
 * reopened after a restart in their places, so a daemon restart can put each
 * tab back in its position. */
export function persistedOpenPreviews(
	session: Session,
): PersistedOpenPreview[] | undefined {
	const isDeferred = (key: string | undefined) =>
		session.deferredCommands?.some((c) => c.previewKey === key) === true;
	const open = (session.openPreviewEntries ?? []).flatMap((e): Ranked[] => {
		const rank = e.restoredRank ?? -1;
		if (e.preview.kind === "show") return [{ item: { show: e.preview }, rank }];
		// why: only a deferred command is re-run after a restart, so nothing would reopen another's
		if (e.preview.kind === "browser-request" && !isDeferred(e.previewKey))
			return [];
		return e.waiter && e.previewKey !== undefined
			? [{ item: { previewKey: e.previewKey }, rank }]
			: [];
	});
	const awaited = Object.entries(session.restoredPreviewRanks ?? {}).map(
		([previewKey, rank]): Ranked => ({ item: { previewKey }, rank }),
	);
	const items = [...open, ...awaited]
		.sort((a, b) => a.rank - b.rank)
		.map((e) => e.item);
	return items.length > 0 ? items : undefined;
}
