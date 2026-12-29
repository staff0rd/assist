import { buildReviewYoloOffMessage } from "../../backlog/buildReviewYoloOffMessage";
import { buildReviewYoloOnMessage } from "../../backlog/buildReviewYoloOnMessage";
import { daemonLog } from "./daemonLog";
import type { DeferredDeliveryHost } from "./DeferredDeliveryHost";
import { deliverToSession } from "./deliverToSession";
import type { Session } from "./types";

const yoloMessages = new Set([
	buildReviewYoloOnMessage(),
	buildReviewYoloOffMessage(),
]);

/* why: an earlier flip still waiting for delivery would reach the agent after
 * nothing newer, so it is dropped and only the latest setting is sent. */
function dropQueuedYoloMessages(session: Session): void {
	const pending = session.pendingDeferredResults;
	if (!pending?.length) return;
	const kept = pending.filter((text) => !yoloMessages.has(text));
	if (kept.length === pending.length) return;
	session.pendingDeferredResults = kept.length ? kept : undefined;
	daemonLog(
		`session ${session.id} dropped ${pending.length - kept.length} queued review yolo message(s) superseded by a newer flip`,
	);
}

export function announceReviewYolo(
	m: DeferredDeliveryHost,
	id: string,
	wasEnabled: boolean,
	enabled: boolean,
): void {
	if (enabled === wasEnabled) return;
	const session = m.session(id);
	if (!session?.reviewStarted) return;
	dropQueuedYoloMessages(session);
	deliverToSession(
		m,
		id,
		enabled ? buildReviewYoloOnMessage() : buildReviewYoloOffMessage(),
		`review yolo ${enabled ? "on" : "off"}: session ${id}`,
	);
}
