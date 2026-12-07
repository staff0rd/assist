import { loadConfigFrom } from "../../../../shared/loadConfigFrom";
import { daemonLog } from "../daemonLog";

export function readSessionPin(cwd: string): string | undefined {
	try {
		return loadConfigFrom(cwd).sessions?.node || undefined;
	} catch (error) {
		const reason = error instanceof Error ? error.message : String(error);
		daemonLog(`sessions.node unreadable for ${cwd}: ${reason}`);
		return undefined;
	}
}
