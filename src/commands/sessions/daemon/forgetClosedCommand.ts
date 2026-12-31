import { daemonLog } from "./daemonLog";
import { deferredCommandLabel } from "./deferredCommandLabel";
import type { PendingDeferredCommand } from "./pendingDeferredCommandSchema";
import { untrackDeferredCommand } from "./trackDeferredCommand";
import type { Session } from "./types";

export function forgetClosedCommand(
	session: Session,
	command: PendingDeferredCommand,
) {
	untrackDeferredCommand(session, command);
	daemonLog(
		`defer-command ${deferredCommandLabel(command.argv)} not reopened: session ${session.id} closed its preview before the daemon restart`,
	);
}
