import type { RelayLine } from "../../../extension/browserLink/types";
import type { HeldRequest, RelayListener } from "./HeldRequest";
import { heldRequestWriter } from "./heldRequestWriter";
import { unheardPromptCloser } from "./unheardPromptCloser";

// why: a daemon restart ends the waiting process, and the one that replaces it takes a while to come back
const RESUME_WITHIN_MS = 2 * 60_000;

/** Requests that outlive the process that sent them, so that another can take over the wait without sending them again. */
export function createHeldRequests(
	closePrompt: (id: string) => void,
	resumeWithinMs = RESUME_WITHIN_MS,
) {
	const byId = new Map<string, HeldRequest>();
	const closeUnheard = unheardPromptCloser(closePrompt, resumeWithinMs);
	const pass = heldRequestWriter(byId, closeUnheard, resumeWithinMs);

	const handle = (held: HeldRequest, listener: RelayListener) => ({
		write: (line: RelayLine) => pass(held, line),
		left(): void {
			if (held.listener !== listener) return;
			held.listener = undefined;
			if (!held.outcome) closeUnheard(held);
		},
	});

	return {
		open: (listener: RelayListener) =>
			handle({ listener, resumed: false }, listener),
		/** Moves the wait to this listener, telling it where the request stands; undefined when there is no such request. */
		resume(id: string, listener: RelayListener) {
			const held = byId.get(id);
			if (!held) return undefined;
			if (!held.outcome) clearTimeout(held.timer);
			held.listener?.write({ handedOver: true });
			held.listener = listener;
			held.resumed = true;
			const now = held.outcome ?? held.waiting;
			if (now) listener.write(now);
			return handle(held, listener);
		},
	};
}
