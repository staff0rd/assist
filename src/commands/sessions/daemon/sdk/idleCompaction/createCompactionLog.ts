import { daemonLog } from "../../daemonLog";
import type { TurnCacheUsage } from "../DrivenTurnEvent";

export const idleMinutesText = (ms: number) => (ms / 60_000).toFixed(1);

export type IdleCompactionOutcome = TurnCacheUsage & {
	triggeredAt: Date;
	idleMs: number;
	durationMs: number;
	contextTokensBefore: number;
	withinTtl: boolean;
};

type Compacting = { triggeredAt: Date; idleMs: number; tokensBefore: number };

export function createCompactionLog(
	label: string,
	record: (outcome: IdleCompactionOutcome) => void,
) {
	let compacting: Compacting | undefined;
	return {
		started: (tokens: number, idleMs: number) => {
			compacting = { triggeredAt: new Date(), idleMs, tokensBefore: tokens };
		},
		completed: (tokens: number, usage: TurnCacheUsage | undefined) => {
			if (!compacting) return;
			const { triggeredAt, idleMs, tokensBefore } = compacting;
			compacting = undefined;
			const durationMs = Date.now() - triggeredAt.getTime();
			const seconds = (durationMs / 1000).toFixed(1);
			const summary = `${label} idle compaction completed in ${seconds}s, context ${tokensBefore} -> ${tokens} tokens`;
			if (!usage) return daemonLog(`${summary}, cache usage unknown`);
			const withinTtl = usage.cacheReadTokens >= usage.cacheCreationTokens;
			daemonLog(
				`${summary}, cache ${withinTtl ? "hit" : "miss"} (read ${usage.cacheReadTokens}, created ${usage.cacheCreationTokens})`,
			);
			record({
				...usage,
				triggeredAt,
				idleMs,
				durationMs,
				contextTokensBefore: tokensBefore,
				withinTtl,
			});
		},
	};
}
