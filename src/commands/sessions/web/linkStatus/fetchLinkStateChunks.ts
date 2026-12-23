import { linkRefKey } from "./linkRefKey";
import type { LinkRef, LinkResult } from "./LinkState";
import { linkStateCache } from "./linkStateCache";

export type QueryLinkStates = (
	refs: LinkRef[],
) => Promise<(LinkResult | null)[]>;

const CHUNK_SIZE = 100;

export async function fetchLinkStateChunks(
	refs: LinkRef[],
	query: QueryLinkStates,
): Promise<Map<string, LinkResult | null>> {
	const resolved = new Map<string, LinkResult | null>();
	for (let start = 0; start < refs.length; start += CHUNK_SIZE) {
		const chunk = refs.slice(start, start + CHUNK_SIZE);
		const results = await query(chunk).catch(() => undefined);
		if (!results) continue;
		chunk.forEach((ref, i) => {
			const key = linkRefKey(ref);
			const result = results[i] ?? null;
			resolved.set(key, result);
			linkStateCache.set(key, result);
		});
	}
	return resolved;
}
