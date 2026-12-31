import { daemonLog } from "./daemonLog";
import type { DeferredDeliveryHost } from "./DeferredDeliveryHost";
import { withClosing } from "./withClosing";
import type { Session } from "./types";

/* why: typing into a Codex turn that is still running would interleave with
 * it, and typing over an open permission prompt would answer the prompt, so a
 * decision that lands then waits until the session goes idle without one. */
export function typeDeferredResult(
	session: Session,
	text: string,
	host: DeferredDeliveryHost,
	closing?: () => string,
): "typed" | "queued" {
	if (
		session.status === "waiting" &&
		!session.permissionActive &&
		!session.pendingDeferredResults?.length
	) {
		host.io.typePrompt(session.id, withClosing(text, closing));
		return "typed";
	}
	session.pendingDeferredResults = [
		...(session.pendingDeferredResults ?? []),
		text,
	];
	daemonLog(
		`session ${session.id} queued a deferred result until the session is idle`,
	);
	return "queued";
}
