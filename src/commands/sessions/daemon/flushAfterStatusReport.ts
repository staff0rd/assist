import type { DeferredDeliveryHost } from "./DeferredDeliveryHost";
import { flushDeferredResults } from "./flushDeferredResults";

type FlushHost = DeferredDeliveryHost & {
	io: { flushPendingPrompts: (id: string) => void };
};

/* why: a permission prompt can close without a status change, which never
 * fires the idle hook, so held prompts and deferred results flush here too. */
export function flushAfterStatusReport(host: FlushHost, id: string): void {
	host.io.flushPendingPrompts(id);
	const session = host.session(id);
	if (session) flushDeferredResults(session, host);
}
