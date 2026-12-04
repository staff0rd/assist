import { approveUnlockPin } from "../../../notify/approveUnlockPin";
import { daemonLog } from "../daemonLog";
import type { SessionManager } from "../SessionManager";

export async function approveSessionPin(
	m: SessionManager,
	sessionId: string,
	area: string,
	pin: string,
): Promise<boolean> {
	const outcome = await approveUnlockPin(area, pin);
	daemonLog(
		`unlock-pin: session ${sessionId} ${area} unlock ${outcome ? "approved" : "not approved"} from the iOS app`,
	);
	if (outcome) m.io.typePrompt(sessionId, outcome);
	return outcome !== undefined;
}
