import type { HarnessKind } from "../../../../../shared/harnesses";
import type { ObservedSdkTurnTracker } from "../observeSdkTurns";
import { createIdleCompaction } from "./createIdleCompaction";
import { idleCompactionSettings } from "./idleCompactionSettings";
import { persistIdleCompaction } from "./persistIdleCompaction";

export function drivenIdleCompaction(
	harness: HarnessKind,
	sessionId: string | undefined,
	cwd: string | undefined,
	turn: () => ObservedSdkTurnTracker,
) {
	if (harness !== "claude-sdk") return undefined;
	const label = `session ${sessionId ?? "?"}`;
	return createIdleCompaction(label, {
		settings: () => idleCompactionSettings(cwd),
		isBusy: () => turn().isBusy(),
		send: (text) => turn().send(text),
		record: (outcome) =>
			void persistIdleCompaction({ ...outcome, sessionId: sessionId ?? "?" }),
	});
}
