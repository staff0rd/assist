import type { IdleCompactionSettings } from "../../../../../shared/types";
import { daemonLog } from "../../daemonLog";
import type { TurnCacheUsage } from "../DrivenTurnEvent";
import {
	createCompactionLog,
	type IdleCompactionOutcome,
} from "./createCompactionLog";
import { createIdleTimer } from "./createIdleTimer";
import { describeIdle, fireIdleCompaction } from "./fireIdleCompaction";
import type { ResumedIdle } from "./readLastTurnEnd";

type IdleCompactionDeps = {
	settings: () => IdleCompactionSettings;
	isBusy: () => boolean;
	send: (text: string) => void;
	record: (outcome: IdleCompactionOutcome) => void;
};

export function createIdleCompaction(label: string, deps: IdleCompactionDeps) {
	let contextTokens = 0;
	let lastUsage: TurnCacheUsage | undefined;
	const log = createCompactionLog(label, deps.record);
	const timer = createIdleTimer(() =>
		fireIdleCompaction(
			{
				label,
				settings: deps.settings(),
				busy: deps.isBusy(),
				idleMs: timer.idleMs(),
				contextTokens,
			},
			() => {
				log.started(contextTokens, timer.idleMs());
				deps.send("/compact");
			},
		),
	);
	const arm = (since: number) => timer.arm(since, deps.settings().idleMinutes);
	return {
		context: (tokens: number, usage?: TurnCacheUsage) => {
			contextTokens = tokens;
			lastUsage = usage;
		},
		idle: () => {
			log.completed(contextTokens, lastUsage);
			arm(Date.now());
		},
		resumed: ({ tokens, lastTurnEnd }: ResumedIdle) => {
			if (deps.isBusy() || timer.idleSince() > lastTurnEnd) return;
			contextTokens = tokens;
			arm(lastTurnEnd);
			daemonLog(
				`${label} idle compaction armed on resume: ${describeIdle(timer.idleMs(), contextTokens)}`,
			);
		},
		busy: timer.clear,
		dispose: timer.clear,
	};
}
