import { buildReviewYoloOffMessage } from "../../backlog/buildReviewYoloOffMessage";
import { buildReviewYoloOnMessage } from "../../backlog/buildReviewYoloOnMessage";
import type { DeferredDeliveryHost } from "./DeferredDeliveryHost";
import { deliverToSession } from "./deliverToSession";
import { dropQueuedYoloMessages } from "./dropQueuedYoloMessages";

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
