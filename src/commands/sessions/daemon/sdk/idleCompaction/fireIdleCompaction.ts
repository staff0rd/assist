import type { IdleCompactionSettings } from "../../../../../shared/types";
import { daemonLog } from "../../daemonLog";
import { idleMinutesText } from "./createCompactionLog";
import { idleCompactionSkipReason } from "./idleCompactionSkipReason";

type FireState = {
	label: string;
	settings: IdleCompactionSettings;
	busy: boolean;
	idleMs: number;
	contextTokens: number;
};

export const describeIdle = (idleMs: number, contextTokens: number) =>
	`idle ${idleMinutesText(idleMs)}m, context ${contextTokens} tokens`;

export function fireIdleCompaction(
	{ label, settings, busy, idleMs, contextTokens }: FireState,
	compact: () => void,
): void {
	const described = describeIdle(idleMs, contextTokens);
	const skip = idleCompactionSkipReason(settings, busy, idleMs, contextTokens);
	if (skip)
		return daemonLog(`${label} idle compaction skipped: ${skip}, ${described}`);
	daemonLog(
		`${label} idle compaction triggered: sending /compact, ${described}`,
	);
	compact();
}
