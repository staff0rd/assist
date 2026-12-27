import { setTimeout as sleep } from "node:timers/promises";
import { isNewerBuild } from "../../../../extension/isNewerBuild";
import type { UpdateDeps } from "./types";

const CONNECT_TIMEOUT_MS = 90_000;
const POLL_MS = 500;

/** Waits for the agent profile to connect with at least this version, resolving to why it did not. */
export async function waitForExtension(
	agent: UpdateDeps["agent"],
	{ profile, version }: { profile: string; version: string },
): Promise<string | undefined> {
	const deadline = Date.now() + CONNECT_TIMEOUT_MS;
	for (;;) {
		const connected = agent.link(profile)?.version;
		if (connected && !isNewerBuild(version, connected)) return undefined;
		if (Date.now() >= deadline)
			return connected
				? `Firefox restarted, but was still connected with v${connected} ${CONNECT_TIMEOUT_MS / 1000}s later`
				: `Firefox restarted, but its assist extension did not connect within ${CONNECT_TIMEOUT_MS / 1000}s`;
		await sleep(POLL_MS);
	}
}
