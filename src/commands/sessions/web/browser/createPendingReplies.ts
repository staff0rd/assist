import { randomUUID } from "node:crypto";
import type {
	BrowserReply,
	WindowOwner,
} from "../../../extension/browserLink/types";
import { noReplyError } from "./noReplyError";
import { type Pending, takePending } from "./takePending";
import { relayError } from "./relayError";

export function createPendingReplies<S>() {
	const pending = new Map<string, Pending<S>>();

	const take = (id: string) => takePending(pending, id);

	return {
		send(
			ws: S,
			timeoutMs: number,
			write: (id: string) => void,
			owner?: WindowOwner,
		): Promise<BrowserReply> {
			const id = randomUUID();
			return new Promise((resolve, reject) => {
				const timer = setTimeout(() => {
					pending.delete(id);
					reject(noReplyError(timeoutMs));
				}, timeoutMs);
				pending.set(id, { ws, owner, timer, resolve, reject });
				write(id);
			});
		},
		socketOf: (id: string): S | undefined => pending.get(id)?.ws,
		ownerOf: (id: string): WindowOwner | undefined => pending.get(id)?.owner,
		isPending: (ws: S, id: string): boolean => pending.get(id)?.ws === ws,
		settle(id: string, reply: BrowserReply): void {
			take(id)?.resolve(reply);
		},
		dropSocket(ws: S): void {
			for (const [id, entry] of pending) {
				if (entry.ws !== ws) continue;
				take(id)?.reject(
					relayError("the assist extension disconnected before replying", 502),
				);
			}
		},
	};
}
