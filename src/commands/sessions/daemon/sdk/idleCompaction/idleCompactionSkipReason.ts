import type { IdleCompactionSettings } from "../../../../../shared/types";

export function idleCompactionSkipReason(
	settings: IdleCompactionSettings,
	busy: boolean,
	contextTokens: number,
): string | undefined {
	if (!settings.enabled) return "disabled";
	if (busy) return "session busy";
	if (contextTokens < settings.minTokens)
		return `context below ${settings.minTokens} tokens`;
	return undefined;
}
