import type { RelayLine } from "../../../extension/browserLink/types";
import type { HeldRequest } from "./HeldRequest";

/** Records where a request stands, tells whoever waits on it, and keeps its result for a process that is just taking over. */
export function heldRequestWriter(
	byId: Map<string, HeldRequest>,
	closeUnheard: (held: HeldRequest) => void,
	keepResultMs: number,
) {
	function forgetLater(held: HeldRequest, id: string): void {
		clearTimeout(held.timer);
		held.timer = setTimeout(() => byId.delete(id), keepResultMs);
		held.timer.unref();
	}

	return (held: HeldRequest, line: RelayLine): void => {
		held.waiting = "waitingTo" in line ? line : undefined;
		if ("waitingTo" in line) {
			held.id = line.id;
			byId.set(line.id, held);
		}
		if ("status" in line) held.outcome = line;
		held.listener?.write(line);
		if (held.outcome && held.id !== undefined) forgetLater(held, held.id);
		else closeUnheard(held);
	};
}
