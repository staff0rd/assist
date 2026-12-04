import type { IdleCompactionSettings } from "../../../../../shared/types";
import { daemonLog } from "../../daemonLog";
import { createCompactionLog, idleMinutesText } from "./createCompactionLog";
import { idleCompactionSkipReason } from "./idleCompactionSkipReason";

type IdleCompactionDeps = {
	settings: () => IdleCompactionSettings;
	isBusy: () => boolean;
	send: (text: string) => void;
};

export function createIdleCompaction(label: string, deps: IdleCompactionDeps) {
	let timer: ReturnType<typeof setTimeout> | undefined;
	let contextTokens = 0;
	let idleSince = 0;
	const log = createCompactionLog(label);
	const clear = () => {
		if (timer) clearTimeout(timer);
		timer = undefined;
	};
	const fire = () => {
		timer = undefined;
		const state = `idle ${idleMinutesText(Date.now() - idleSince)}m, context ${contextTokens} tokens`;
		const skip = idleCompactionSkipReason(
			deps.settings(),
			deps.isBusy(),
			contextTokens,
		);
		if (skip)
			return daemonLog(`${label} idle compaction skipped: ${skip}, ${state}`);
		daemonLog(`${label} idle compaction triggered: sending /compact, ${state}`);
		log.started(contextTokens);
		deps.send("/compact");
	};
	return {
		context: (tokens: number) => {
			contextTokens = tokens;
		},
		idle: () => {
			clear();
			log.completed(contextTokens);
			idleSince = Date.now();
			timer = setTimeout(fire, deps.settings().idleMinutes * 60_000);
			timer.unref?.();
		},
		busy: clear,
		dispose: clear,
	};
}
