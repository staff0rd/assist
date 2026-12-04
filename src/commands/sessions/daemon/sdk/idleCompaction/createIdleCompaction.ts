import type { IdleCompactionSettings } from "../../../../../shared/types";
import { daemonLog } from "../../daemonLog";
import { createCompactionLog, idleMinutesText } from "./createCompactionLog";
import { createIdleTimer } from "./createIdleTimer";
import { idleCompactionSkipReason } from "./idleCompactionSkipReason";
import type { ResumedIdle } from "./readLastTurnEnd";

type IdleCompactionDeps = {
	settings: () => IdleCompactionSettings;
	isBusy: () => boolean;
	send: (text: string) => void;
};

export function createIdleCompaction(label: string, deps: IdleCompactionDeps) {
	let contextTokens = 0;
	const log = createCompactionLog(label);
	const describe = () =>
		`idle ${idleMinutesText(timer.idleMs())}m, context ${contextTokens} tokens`;
	const timer = createIdleTimer(() => {
		const skip = idleCompactionSkipReason(
			deps.settings(),
			deps.isBusy(),
			timer.idleMs(),
			contextTokens,
		);
		if (skip)
			return daemonLog(
				`${label} idle compaction skipped: ${skip}, ${describe()}`,
			);
		daemonLog(
			`${label} idle compaction triggered: sending /compact, ${describe()}`,
		);
		log.started(contextTokens);
		deps.send("/compact");
	});
	const arm = (since: number) => timer.arm(since, deps.settings().idleMinutes);
	return {
		context: (tokens: number) => {
			contextTokens = tokens;
		},
		idle: () => {
			log.completed(contextTokens);
			arm(Date.now());
		},
		resumed: ({ tokens, lastTurnEnd }: ResumedIdle) => {
			if (deps.isBusy() || timer.idleSince() > lastTurnEnd) return;
			contextTokens = tokens;
			arm(lastTurnEnd);
			daemonLog(`${label} idle compaction armed on resume: ${describe()}`);
		},
		busy: timer.clear,
		dispose: timer.clear,
	};
}
