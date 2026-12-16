import { daemonLog } from "./daemonLog";
import type { PersistedSession } from "./persistedSessionSchema";
import { restoredOpenPreviews } from "./restoredOpenPreviews";
import type { OpenPreview } from "./types";

/** The show tabs open before the restart, each at its old position. */
export function restoredShows(
	id: string,
	persisted: PersistedSession,
): OpenPreview[] | undefined {
	const shows = restoredOpenPreviews(persisted).flatMap((item, rank) =>
		"show" in item ? [{ preview: item.show, restoredRank: rank }] : [],
	);
	if (shows.length === 0) return undefined;
	daemonLog(`pr-preview shows restored: id=${id} count=${shows.length}`);
	return shows;
}
