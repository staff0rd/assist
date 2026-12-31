import { supersededPreviewMessage } from "../shared/supersededPreviewMessage";
import { isBrowserCommand } from "./isBrowserCommand";
import type { PendingDeferredCommand } from "./pendingDeferredCommandSchema";
import type { DeferredResult } from "./runDeferredCommand";

/** Why a deferred command's result has nothing to tell the agent; undefined when it does. */
export function withheldResultReason(
	command: PendingDeferredCommand,
	{ exitCode, output }: DeferredResult,
): string | undefined {
	if (command.closedByAgent) return "preview closed by the agent";
	if (isBrowserCommand(command)) return undefined;
	return exitCode === 0 && output.includes(supersededPreviewMessage)
		? "superseded"
		: undefined;
}
