import { daemonLog } from "./daemonLog";
import { forgetRestoredRank } from "./forgetRestoredRank";
import type { OpenPreview, Session } from "./types";

/* why: a daemon restart re-runs every unapproved deferred command at once, so
 * their previews arrive in any order; each lands at the position it held before
 * the restart, behind every preview opened since. */
export function insertOpenPreview(
	session: Session,
	entry: OpenPreview,
): OpenPreview[] {
	const open = session.openPreviewEntries ?? [];
	const key = entry.previewKey;
	const rank =
		key === undefined ? undefined : session.restoredPreviewRanks?.[key];
	if (key === undefined || rank === undefined) return [entry, ...open];
	forgetRestoredRank(session, key);
	const placed = { ...entry, restoredRank: rank };
	const index = open.findIndex((e) => (e.restoredRank ?? -1) > rank);
	daemonLog(
		`pr-preview reopened in place: id=${session.id} requestId=${entry.preview.requestId} rank=${rank} position=${index === -1 ? open.length : index}`,
	);
	return index === -1
		? [...open, placed]
		: [...open.slice(0, index), placed, ...open.slice(index)];
}
