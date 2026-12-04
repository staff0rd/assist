import type { HarnessKind } from "../../../../../shared/harnesses";
import type { ObservedSdkTurnTracker } from "../observeSdkTurns";
import { createIdleCompaction } from "./createIdleCompaction";
import { idleCompactionSettings } from "./idleCompactionSettings";

export function drivenIdleCompaction(
	harness: HarnessKind,
	label: string,
	cwd: string | undefined,
	turn: () => ObservedSdkTurnTracker,
) {
	if (harness !== "claude-sdk") return undefined;
	return createIdleCompaction(label, {
		settings: () => idleCompactionSettings(cwd),
		isBusy: () => turn().isBusy(),
		send: (text) => turn().send(text),
	});
}
