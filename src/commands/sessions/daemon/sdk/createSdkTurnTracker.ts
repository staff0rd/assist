import { createSdkInterrupt } from "./createSdkInterrupt";
import { createSdkMessageQueue } from "./createSdkMessageQueue";
import type { SdkSessionControl } from "./createSdkSessionProcess";
import { createSdkTurnEmitter } from "./createSdkTurnEmitter";
import type { DrivenTurnStatus } from "./DrivenTurnEvent";
import { pushSdkMessage } from "./pushSdkMessage";

export type SdkTurnTracker = ReturnType<typeof createSdkTurnTracker>;

export function createSdkTurnTracker(
	label: string,
	control: SdkSessionControl,
	push: (text: string) => void,
) {
	let busy = false;
	const emit = createSdkTurnEmitter(label, control);
	const queue = createSdkMessageQueue(label, control, push);
	const interrupt = createSdkInterrupt(label, (pending) => {
		control.emit({ kind: "interrupting", pending });
		if (pending) control.emit({ kind: "pending", texts: [] });
	});
	const setStatus = (next: DrivenTurnStatus) => {
		busy = next === "running";
		if (next === "waiting") {
			emit.activity(null);
			interrupt.clear();
			busy = queue.flush();
			if (busy) return;
		}
		emit.status(next);
	};
	return {
		setActivity: emit.activity,
		setElapsed: emit.elapsed,
		stopProcessWatch: emit.stopProcessWatch,
		setStatus,
		isBusy: () => busy,
		start: (prompt: string) => {
			busy = true;
			push(prompt);
		},
		send: (text: string, closing?: () => string) => {
			if (busy) return queue.add(text, closing);
			pushSdkMessage(label, control, push, text, closing);
			setStatus("running");
		},
		dequeue: queue.remove,
		interrupt: (request: () => Promise<void>) => {
			/* why: the displayed status can claim a turn the query never started
			 * (e.g. a late hook report), so Stop settles it back to waiting. */
			if (!busy) emit.resyncStatus("waiting");
			interrupt.request(busy, request);
		},
	};
}
