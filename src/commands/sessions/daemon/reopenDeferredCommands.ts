import { abandonApprovedCommand } from "./abandonApprovedCommand";
import { daemonLog } from "./daemonLog";
import { deferredCommandLabel } from "./deferredCommandLabel";
import { deliverDeferredResult } from "./deliverDeferredResult";
import { forgetClosedCommand } from "./forgetClosedCommand";
import { newDeferredRef } from "./newDeferredRef";
import type { PendingDeferredCommand } from "./pendingDeferredCommandSchema";
import { relayApprovedRunning } from "./relayApprovedRunning";
import { reopenedCommandEnv } from "./reopenedCommandEnv";
import { runDeferredCommand } from "./runDeferredCommand";
import { workflowQueryEnv } from "./sdk/workflowQueryEnv";
import type { DeferredDeliveryHost } from "./DeferredDeliveryHost";
import type { Session } from "./types";

export function reopenDeferredCommands(
	sessions: Iterable<Session>,
	m: DeferredDeliveryHost,
): void {
	for (const session of sessions) {
		const pending = session.deferredCommands ?? [];
		if (pending.length === 0) continue;
		if (!session.pty) {
			session.deferredCommands = undefined;
			daemonLog(
				`defer-command ${pending.map((c) => deferredCommandLabel(c.argv)).join(", ")} dropped on restore: session ${session.id} is not live`,
			);
			continue;
		}
		for (const command of pending)
			if (command.closedByAgent) forgetClosedCommand(session, command);
			else if (command.approved) abandonApprovedCommand(session, command, m);
			else reopen(session, command, m);
	}
}

function reopen(
	session: Session,
	command: PendingDeferredCommand,
	m: DeferredDeliveryHost,
): void {
	const { id } = session;
	// why: a command saved before references existed has none
	command.ref ??= newDeferredRef(session);
	const pid = runDeferredCommand(
		{
			...command,
			env: reopenedCommandEnv(
				workflowQueryEnv(process.env, id, undefined, command.cwd),
				command.env,
			),
		},
		(result) => deliverDeferredResult(m, id, command, result),
		undefined,
		(output) => relayApprovedRunning(m, id, command, output),
	);
	daemonLog(
		`defer-command ${deferredCommandLabel(command.argv)} reopened after daemon restart: session ${id} pid ${pid ?? "none"}`,
	);
}
