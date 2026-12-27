import { randomUUID } from "node:crypto";
import type {
	BrowserReply,
	WindowOwner,
} from "../../../extension/browserLink/types";
import { noReplyError } from "./noReplyError";
import { pendingOn } from "./pendingOn";
import { type Pending, takePending } from "./takePending";
import { relayError } from "./relayError";

export function createPendingReplies<S>() {
	const pending = new Map<string, Pending<S>>();

	const take = (id: string) => takePending(pending, id);

	const startLimit = (id: string, timeoutMs: number) =>
		setTimeout(() => take(id)?.reject(noReplyError(timeoutMs)), timeoutMs);

	return {
		send(
			ws: S,
			timeoutMs: number,
			write: (id: string) => void,
			owner?: WindowOwner,
		): Promise<BrowserReply> {
			const id = randomUUID();
			return new Promise((resolve, reject) => {
				const timer = startLimit(id, timeoutMs);
				pending.set(id, { ws, owner, timer, resolve, reject });
				write(id);
			});
		},
		/** Stops the time limit while the user is asked; a new one starts once they have answered. */
		limit(id: string, timeoutMs: number | undefined): void {
			const entry = pending.get(id);
			if (!entry) return;
			clearTimeout(entry.timer);
			entry.timer =
				timeoutMs === undefined ? undefined : startLimit(id, timeoutMs);
		},
		socketOf: (id: string): S | undefined => pending.get(id)?.ws,
		ownerOf: (id: string): WindowOwner | undefined => pending.get(id)?.owner,
		/** The requests this browser has not answered yet. */
		openOn: (ws: S) => pendingOn(pending, ws),
		isPending: (ws: S, id: string): boolean => pending.get(id)?.ws === ws,
		settle(id: string, reply: BrowserReply): void {
			take(id)?.resolve(reply);
		},
		dropSocket(ws: S): void {
			for (const { id } of pendingOn(pending, ws))
				take(id)?.reject(
					relayError("the assist extension disconnected before replying", 502),
				);
		},
	};
}
