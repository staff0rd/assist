import { setTimeout as sleep } from "node:timers/promises";
import { browserConnection } from "./browserConnection";

const POLL_MS = 1_000;

/** Waits for a browser to connect and have a tab to report on, resolving to whether one connected in time. */
export async function waitForBrowser(
	server: string,
	timeoutMs: number,
): Promise<boolean> {
	const deadline = Date.now() + timeoutMs;
	for (;;) {
		const connection = await browserConnection(server);
		if (connection === "ready") return true;
		if (Date.now() >= deadline) return connection === "no tab";
		await sleep(POLL_MS);
	}
}
