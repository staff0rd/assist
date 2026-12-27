import type { Session } from "./createSession";
import type { DeferredDeliveryHost } from "./DeferredDeliveryHost";
import { closeEndedSessionRequests } from "./closeEndedSessionRequests";
import { flushDeferredResults } from "./flushDeferredResults";
import { advanceWrapUp } from "./wrapUp/advanceWrapUp";
import { makeStatusChangeHandler } from "./makeStatusChangeHandler";
import {
	queuedTransferTrigger,
	type TriggerHost,
} from "./transfer/queuedTransferTrigger";

export function makeManagerStatusHandler(
	sessions: Map<string, Session>,
	host: TriggerHost & DeferredDeliveryHost,
) {
	const transfer = queuedTransferTrigger(host);
	return makeStatusChangeHandler(sessions, {
		dismiss: (id, closeServerRuns) => host.dismissSession(id, closeServerRuns),
		notify: () => host.update(() => true),
		idle: (session) => {
			flushDeferredResults(session, host);
			if (closeEndedSessionRequests(session)) host.update(() => true);
			if (advanceWrapUp(session, host)) host.update(() => true);
			void transfer(session);
		},
	});
}
