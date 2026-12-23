import type { LinkResult } from "./LinkState";

const CACHE_TTL_MS = 5 * 60_000;
const entries = new Map<string, { at: number; result: LinkResult | null }>();

export const linkStateCache = {
	get(key: string): LinkResult | null | undefined {
		const hit = entries.get(key);
		if (!hit) return undefined;
		if (Date.now() - hit.at < CACHE_TTL_MS) return hit.result;
		entries.delete(key);
		return undefined;
	},
	set(key: string, result: LinkResult | null): void {
		entries.set(key, { at: Date.now(), result });
	},
	clear(): void {
		entries.clear();
	},
};
