import { withClosing } from "../withClosing";

export type QueuedMessage = { text: string; closing?: () => string };

/** The queue as one message, with a single closing however many messages have one. */
export function joinQueuedMessages(queued: QueuedMessage[]): string {
	return withClosing(
		queued.map((m) => m.text).join("\n\n"),
		queued.flatMap((m) => m.closing ?? []).at(-1),
	);
}
