import { sendTo } from "./broadcast";
import type { Session } from "./createSession";
import { daemonLog } from "./daemonLog";
import type { OpenPreview } from "./types";

export function supersedePendingPreview(
	session: Session,
	{ preview: pending, taskId, waiter }: OpenPreview,
	newRequestId: unknown,
	newTaskId?: string,
): string | undefined {
	if (!waiter) return undefined;
	const notifyWaiter = () =>
		sendTo(waiter, {
			type: "pr-superseded",
			requestId: pending.requestId,
			supersededBy: newRequestId,
		});
	const label = `pr-preview superseded: id=${session.id} old=${pending.requestId} new=${newRequestId}`;
	const stopTask = session.pty?.sdk?.stopTask;
	/* why: any exit of the superseded background task wakes the SDK agent with
	 * its completion, which it answers as if that preview were still open;
	 * stopping the task ends it without a notification. */
	// why: a command that replaces its own preview is still running
	if (taskId && taskId !== newTaskId && stopTask) {
		stopTask(taskId).then(
			() => daemonLog(`${label} task=${taskId} stopped`),
			(error: unknown) => {
				daemonLog(
					`${label} task=${taskId} stop failed (${error instanceof Error ? error.message : String(error)}); notifying waiter`,
				);
				notifyWaiter();
			},
		);
		return pending.requestId;
	}
	notifyWaiter();
	daemonLog(label);
	return pending.requestId;
}
