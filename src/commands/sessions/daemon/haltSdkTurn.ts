import type { Session } from "./createSession";
import { daemonLog } from "./daemonLog";

export const haltTiming = { pollMs: 100, timeoutMs: 5000 };

type SdkHandle = NonNullable<NonNullable<Session["pty"]>["sdk"]>;

function turnSettled(session: Session): Promise<boolean> {
	const deadline = Date.now() + haltTiming.timeoutMs;
	return new Promise((resolve) => {
		const tick = () => {
			if (session.status !== "running") return resolve(true);
			if (Date.now() >= deadline) return resolve(false);
			setTimeout(tick, haltTiming.pollMs);
		};
		tick();
	});
}

function clearQueueBeforeInterruptFlushesIt(session: Session, sdk: SdkHandle) {
	const queued = session.sdkQueued ?? [];
	for (let i = queued.length - 1; i >= 0; i--) sdk.dequeue(i, queued[i]);
}

export async function haltSdkTurn(session: Session): Promise<void> {
	const sdk = session.pty?.sdk;
	if (!sdk) return;
	clearQueueBeforeInterruptFlushesIt(session, sdk);
	if (session.status !== "running") return;
	daemonLog(`session ${session.id} rewind: interrupting the running turn`);
	sdk.interrupt();
	if (!(await turnSettled(session)))
		daemonLog(
			`session ${session.id} rewind: turn still running after ${haltTiming.timeoutMs}ms; the restart will stop it`,
		);
}
