import { getBacklogDir } from "./getBacklogDir";
import { getCachedOriginAsync } from "./getCachedOrigin";
import { loadItemSummaries } from "./loadItemSummaries";
import { searchItemIds } from "./searchItemIds";
import { getReady } from "./shared";
import type { BacklogItemSummary } from "./types";

/**
 * Lightweight counterpart to {@link ./shared.loadBacklog} for the web list:
 * summary columns only, no relations loaded, for the repo at `dir`.
 */
export async function loadBacklogSummaries(
	dir = getBacklogDir(),
): Promise<BacklogItemSummary[]> {
	const { orm } = await getReady(dir);
	return loadItemSummaries(orm, await getCachedOriginAsync(dir));
}

/**
 * Lightweight counterpart to {@link ./shared.searchBacklog}: resolves matching
 * ids, then returns only the summary columns for those items.
 */
export async function searchBacklogSummaries(
	query: string,
	dir = getBacklogDir(),
): Promise<BacklogItemSummary[]> {
	const { orm } = await getReady(dir);
	const origin = await getCachedOriginAsync(dir);
	const ids = await searchItemIds(orm, query, origin);
	const summaries = await loadItemSummaries(orm, origin);
	return summaries.filter((item) => ids.includes(item.id));
}
