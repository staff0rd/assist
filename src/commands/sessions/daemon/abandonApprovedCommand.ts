import type { DeferredDeliveryHost } from "./DeferredDeliveryHost";
import { deferredCommandLabel } from "./deferredCommandLabel";
import { deferredCommandName } from "./deferredCommandName";
import { deliverToSession } from "./deliverToSession";
import type { PendingDeferredCommand } from "./pendingDeferredCommandSchema";
import { untrackDeferredCommand } from "./trackDeferredCommand";
import type { Session } from "./types";

/* why: re-running an approved command would preview its work again while
 * some of it is already done, so the agent is told to check instead. */
export function abandonApprovedCommand(
	session: Session,
	command: PendingDeferredCommand,
	m: DeferredDeliveryHost,
): void {
	untrackDeferredCommand(session, command);
	const name = deferredCommandLabel(command.argv);
	deliverToSession(
		m,
		session.id,
		`${deferredCommandName(command)} was approved, but the sessions daemon restarted while it was running, so it may have stopped part way. Check what it did before running it again.`,
		`defer-command ${name} interrupted after approval by the daemon restart: session ${session.id}, not re-run`,
	);
}
