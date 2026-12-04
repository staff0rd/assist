import type { DeferredDeliveryHost } from "./DeferredDeliveryHost";
import { deliverDeferredResult } from "./deliverDeferredResult";
import type { PendingDeferredCommand } from "./pendingDeferredCommandSchema";
import { relayApprovedRunning } from "./relayApprovedRunning";
import { runDeferredCommand } from "./runDeferredCommand";
import { trackDeferredCommand } from "./trackDeferredCommand";
import type { Session } from "./types";

export function startDeferredCommand(
	m: DeferredDeliveryHost,
	session: Session,
	command: PendingDeferredCommand,
	env: Record<string, string>,
): number | undefined {
	const { id } = session;
	trackDeferredCommand(session, command);
	return runDeferredCommand(
		{ ...command, env },
		(result) => deliverDeferredResult(m, id, command, result),
		undefined,
		(output) => relayApprovedRunning(m, id, command, output),
	);
}
