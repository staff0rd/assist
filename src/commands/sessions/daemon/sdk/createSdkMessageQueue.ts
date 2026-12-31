import { daemonLog } from "../daemonLog";
import type { SdkSessionControl } from "./createSdkSessionProcess";
import { joinQueuedMessages, type QueuedMessage } from "./joinQueuedMessages";

const MAX_LOGGED = 200;

export function quoteForLog(text: string): string {
	return JSON.stringify(
		text.length > MAX_LOGGED ? `${text.slice(0, MAX_LOGGED)}…` : text,
	);
}

/* why: messages sent mid-turn are held here rather than written to the input
 * stream, so the UI can show them as queued until the turn ends and Claude
 * receives them together as its next turn. A closing is worked out
 * only then, and once however many messages have one. */
export function createSdkMessageQueue(
	label: string,
	control: SdkSessionControl,
	push: (text: string) => void,
) {
	let queued: QueuedMessage[] = [];
	const publish = (next: QueuedMessage[], sent?: string) => {
		queued = next;
		control.emit({
			kind: "queued",
			texts: next.map((m) => m.text),
			...(sent && { sent }),
		});
	};
	return {
		add: (text: string, closing?: () => string) => {
			publish([...queued, { text, closing }]);
			daemonLog(
				`${label} sdk message queued behind running turn (${queued.length} queued): ${quoteForLog(text)}`,
			);
		},
		remove: (index: number, text: string): boolean => {
			if (queued[index]?.text !== text) {
				daemonLog(
					`${label} sdk dequeue ignored: no queued message ${index} matching ${quoteForLog(text)} (${queued.length} queued; already sent or changed)`,
				);
				return false;
			}
			publish(queued.filter((_, i) => i !== index));
			daemonLog(
				`${label} sdk queued message ${index} removed (${queued.length} queued): ${quoteForLog(text)}`,
			);
			return true;
		},
		flush: (): boolean => {
			if (!queued.length) return false;
			daemonLog(`${label} sdk sending ${queued.length} queued message(s)`);
			const text = control.prefix(joinQueuedMessages(queued));
			publish([], text);
			push(text);
			return true;
		},
	};
}
