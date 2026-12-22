import { contextBreakdownReplies } from "./useSessionSocket/contextBreakdownReplies";
import type { ReadContext } from "./useReadContext";

export function readContextAction(send: (msg: object) => boolean): ReadContext {
	return (sessionId) => {
		const { requestId, reply } = contextBreakdownReplies.await();
		if (!send({ type: "read-context", sessionId, requestId }))
			contextBreakdownReplies.settle(requestId, {
				ok: false,
				reason: "read-failed",
			});
		return reply;
	};
}
