import { daemonLog } from "../daemonLog";
import type { DeferredDeliveryHost } from "../DeferredDeliveryHost";
import { deliverToSession } from "../deliverToSession";
import type { Session } from "../types";

/* why: runs on every idle transition. A queued wrap-up is delivered now; a
 * sent one that reached idle again ended its turn without a verdict, so it
 * stops counting as wrapping up rather than sticking forever. */
export function advanceWrapUp(
	session: Session,
	host: DeferredDeliveryHost,
): boolean {
	const wrapUp = session.pendingWrapUp;
	if (!wrapUp || session.permissionActive) return false;
	if (session.status !== "waiting") {
		session.pendingWrapUp = undefined;
		daemonLog(
			`wrap-up dropped for session ${session.id}: it is ${session.status}`,
		);
		return true;
	}
	if (wrapUp.stage === "sent") {
		session.pendingWrapUp = undefined;
		daemonLog(
			`wrap-up for session ${session.id} ended its turn without a verdict`,
		);
		return true;
	}
	session.pendingWrapUp = { ...wrapUp, stage: "sent" };
	deliverToSession(
		host,
		session.id,
		wrapUp.prompt,
		`queued wrap-up for session ${session.id}`,
	);
	return true;
}
