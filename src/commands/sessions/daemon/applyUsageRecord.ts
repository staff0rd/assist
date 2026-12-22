import type { ActiveWindow } from "../../../shared/activeWindows";
import type { Session } from "./createSession";
import { recordSessionUsage } from "./recordSessionUsage";

export type UsageRecord = [
	claudeSessionId: string,
	transcriptPath: string | undefined,
	usedPct: number | undefined,
];

export function applyUsageRecord(
	sessions: Iterable<Session>,
	windows: ActiveWindow[],
	notify: () => void,
	...usage: UsageRecord
): void {
	if (recordSessionUsage(sessions, ...usage, windows)) notify();
}
