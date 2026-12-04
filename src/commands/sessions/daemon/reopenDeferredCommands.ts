import { daemonLog } from "./daemonLog";
import { deferredCommandLabel } from "./deferredCommandLabel";
import { deliverDeferredResult } from "./deliverDeferredResult";
import { deliverToSession } from "./deliverToSession";
import type { PendingDeferredCommand } from "./pendingDeferredCommandSchema";
import { relayApprovedRunning } from "./relayApprovedRunning";
import { reopenedCommandEnv } from "./reopenedCommandEnv";
import { runDeferredCommand } from "./runDeferredCommand";
import { workflowQueryEnv } from "./sdk/workflowQueryEnv";
import type { DeferredDeliveryHost } from "./DeferredDeliveryHost";
import { untrackDeferredCommand } from "./trackDeferredCommand";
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
			if (command.approved) abandon(session, command, m);
			else reopen(session.id, command, m);
	}
}

/* why: re-running an approved command would preview its work again while
 * some of it is already done, so the agent is told to check instead. */
function abandon(
	session: Session,
	command: PendingDeferredCommand,
	m: DeferredDeliveryHost,
): void {
	untrackDeferredCommand(session, command);
	const name = deferredCommandLabel(command.argv);
	deliverToSession(
		m,
		session.id,
		`\`assist ${name}\` was approved, but the sessions daemon restarted while it was running, so it may have stopped part way. Check what it did before running it again.`,
		`defer-command ${name} interrupted after approval by the daemon restart: session ${session.id}, not re-run`,
	);
}

function reopen(
	id: string,
	command: PendingDeferredCommand,
	m: DeferredDeliveryHost,
): void {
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
