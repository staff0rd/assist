import { appendDaemonLog } from "../../sessions/daemon/appendDaemonLog";
import { sendToDaemon } from "../../sessions/daemon/sendToDaemon";

export async function reportTailscaleUrl(
	sessionId: string,
	url: string,
): Promise<void> {
	try {
		await sendToDaemon({ type: "tailscale-url", sessionId, url });
	} catch (error) {
		appendDaemonLog(
			`tailscale-url report failed: id=${sessionId}: ${error instanceof Error ? error.message : String(error)}`,
		);
	}
}
