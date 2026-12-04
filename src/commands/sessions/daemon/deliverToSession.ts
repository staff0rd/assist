import { daemonLog } from "./daemonLog";
import type { DeferredDeliveryHost } from "./DeferredDeliveryHost";
import { typeDeferredResult } from "./typeDeferredResult";

export function deliverToSession(
	m: DeferredDeliveryHost,
	id: string,
	text: string,
	label: string,
): void {
	const session = m.session(id);
	if (!session?.pty || session.status === "done") {
		daemonLog(`${label} dropped: session is gone`);
		return;
	}
	if (session.pty.sdk) {
		session.pty.sdk.send(text);
		daemonLog(`${label} delivered as the next message`);
		return;
	}
	const typed = typeDeferredResult(session, text, m);
	daemonLog(
		typed === "typed"
			? `${label} typed into the terminal as the next turn`
			: `${label} queued until the session is idle`,
	);
}
