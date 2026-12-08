import chalk from "chalk";
import { daemonQueuedCount } from "../sessions/shared/daemonQueuedCount";
import { writeSignal } from "./writeSignal";

async function queuedCount(): Promise<number> {
	const sessionId = process.env.ASSIST_SESSION_ID;
	if (!sessionId) return 0;
	return (await daemonQueuedCount(sessionId)) ?? 0;
}

/** Writes the done signal unless the user has queued messages this session has not yet handled. */
export async function signalDone(ids: string[]): Promise<void> {
	const queued = await queuedCount();
	if (queued > 0) {
		const noun = queued === 1 ? "message is" : "messages are";
		console.error(
			chalk.red(
				`Not signalling done: ${queued} ${noun} queued for this session. End your turn so they are delivered, handle them, then run assist signal done again.`,
			),
		);
		process.exitCode = 1;
		return;
	}
	writeSignal("done", ids.length > 0 ? { ids } : undefined);
	console.log("Signal written.");
}
