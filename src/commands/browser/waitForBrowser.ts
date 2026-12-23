import { setTimeout as sleep } from "node:timers/promises";
import { browserConnection } from "./browserConnection";

const POLL_MS = 1_000;

/** Waits for the agent profile to connect and have a tab to report on, resolving to its browser id if it connected in time. */
export async function waitForBrowser(
	server: string,
	agentProfile: string,
	timeoutMs: number,
): Promise<string | undefined> {
	const deadline = Date.now() + timeoutMs;
	for (;;) {
		const connection = await browserConnection(server, agentProfile);
		if (connection.state === "ready") return connection.id;
		if (Date.now() >= deadline)
			return connection.state === "no tab" ? connection.id : undefined;
		await sleep(POLL_MS);
	}
}
