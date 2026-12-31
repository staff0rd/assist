import { daemonLog } from "./daemonLog";
import type { DeferredDeliveryHost } from "./DeferredDeliveryHost";
import { typeDeferredResult } from "./typeDeferredResult";

/** `closing` ends the message with text worked out when it reaches the agent, which can be after a wait. */
export function deliverToSession(
	m: DeferredDeliveryHost,
	id: string,
	text: string,
	label: string,
	closing?: () => string,
): void {
	const session = m.session(id);
	if (!session?.pty || session.status === "done") {
		daemonLog(`${label} dropped: session is gone`);
		return;
	}
	if (session.pty.sdk) {
		session.pty.sdk.send(text, ...(closing ? [closing] : []));
		daemonLog(`${label} delivered as the next message`);
		return;
	}
	const typed = typeDeferredResult(session, text, m, closing);
	daemonLog(
		typed === "typed"
			? `${label} typed into the terminal as the next turn`
			: `${label} queued until the session is idle`,
	);
}
