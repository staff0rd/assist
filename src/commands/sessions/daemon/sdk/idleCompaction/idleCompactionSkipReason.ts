import type { IdleCompactionSettings } from "../../../../../shared/types";

const CACHE_TTL_MS = 60 * 60_000;

export function idleCompactionSkipReason(
	settings: IdleCompactionSettings,
	busy: boolean,
	idleMs: number,
	contextTokens: number,
): string | undefined {
	if (!settings.enabled) return "disabled";
	if (busy) return "session busy";
	if (idleMs >= CACHE_TTL_MS) return "cache already expired";
	if (contextTokens < settings.minTokens)
		return `context below ${settings.minTokens} tokens`;
	return undefined;
}
