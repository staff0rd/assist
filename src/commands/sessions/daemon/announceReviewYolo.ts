import { buildReviewYoloOnMessage } from "../../backlog/buildReviewYoloOnMessage";
import type { DeferredDeliveryHost } from "./DeferredDeliveryHost";
import { deliverToSession } from "./deliverToSession";

export function announceReviewYolo(
	m: DeferredDeliveryHost,
	id: string,
	wasEnabled: boolean,
	enabled: boolean,
): void {
	if (!enabled || wasEnabled) return;
	if (!m.session(id)?.reviewStarted) return;
	deliverToSession(
		m,
		id,
		buildReviewYoloOnMessage(),
		`review yolo on: session ${id}`,
	);
}
