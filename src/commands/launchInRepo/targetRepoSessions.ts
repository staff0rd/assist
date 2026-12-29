import { loadConfigFrom } from "../../shared/loadConfigFrom";

/** What the target repo's `sessions` config says about its new sessions; an unreadable config sets nothing, as it does for a running session. */
export function targetRepoSessions(cwd: string): {
	yolo: boolean;
	pin?: string;
} {
	try {
		const sessions = loadConfigFrom(cwd).sessions;
		return {
			yolo: sessions?.yolo === true,
			...(sessions?.node && { pin: sessions.node }),
		};
	} catch {
		return { yolo: false };
	}
}
