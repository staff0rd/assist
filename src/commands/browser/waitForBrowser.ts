import { setTimeout as sleep } from "node:timers/promises";
import { isNewerBuild } from "../extension/isNewerBuild";
import { browserConnection, type ConnectedBrowser } from "./browserConnection";

const POLL_MS = 1_000;

/** Waits for the agent profile to connect and have a tab to report on, resolving to the connection if it was made in time. With `minVersion`, an older extension does not count as connected. */
export async function waitForBrowser(
	server: string,
	agentProfile: string,
	timeoutMs: number,
	minVersion?: string,
): Promise<ConnectedBrowser | undefined> {
	const deadline = Date.now() + timeoutMs;
	for (;;) {
		const connection = await browserConnection(server, agentProfile);
		const connected =
			connection.state === "none" ||
			(minVersion && isNewerBuild(minVersion, connection.version))
				? undefined
				: connection;
		if (connected?.state === "ready" || Date.now() >= deadline)
			return connected;
		await sleep(POLL_MS);
	}
}
