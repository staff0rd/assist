import { daemonLog } from "./daemonLog";
import type { Session } from "./types";

export function sendHeldSdkMessages(session: Session): void {
	const held = session.pendingPrompts;
	const sdk = session.pty?.sdk;
	if (!sdk || !held?.length) return;
	session.pendingPrompts = undefined;
	daemonLog(`session ${session.id} sending ${held.length} held sdk message(s)`);
	for (const text of held) sdk.send(text);
}
