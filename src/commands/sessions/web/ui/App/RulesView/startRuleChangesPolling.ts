import type { PendingRuleChange } from "../../../../../rules/types";
import { reportCaughtError } from "../../clientFailures/reportCaughtError";
import { createProxyBlipGate } from "../../createProxyBlipGate";
import { startSerialPolling } from "../../startSerialPolling";
import { fetchRuleChanges } from "./fetchRuleChanges";

export function startRuleChangesPolling(
	cwd: string,
	node: string | undefined,
	revision: () => number,
	onChanges: (changes: PendingRuleChange[]) => void,
): () => void {
	const blipGate = createProxyBlipGate();
	return startSerialPolling(async (signal) => {
		const startedAt = revision();
		try {
			const changes = await fetchRuleChanges(cwd, node, blipGate, signal);
			if (!changes) return { failed: true };
			// why: a response requested before a local propose or decide settled may predate it
			if (!signal.aborted && revision() === startedAt) onChanges(changes);
			return { failed: false };
		} catch (error) {
			if (!signal.aborted)
				reportCaughtError(error, "load pending rule changes");
			return { failed: true };
		}
	}).stop;
}
