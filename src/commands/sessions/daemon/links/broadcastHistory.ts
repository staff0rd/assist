import type { HistoricalSession } from "../../shared/parseSessionFile";
import { broadcast, type SessionClient } from "../broadcast";
import { collectHistory } from "../collectHistory";
import { daemonLog } from "../daemonLog";

export async function broadcastHistory(
	viewers: () => Set<SessionClient>,
	linked: Promise<HistoricalSession[]>,
): Promise<void> {
	const sessions = await collectHistory(linked);
	daemonLog(`links: pushing history (${sessions.length} sessions) to viewers`);
	broadcast(viewers(), { type: "history", sessions });
}
