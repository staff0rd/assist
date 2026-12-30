import { watchFile } from "node:fs";
import { join } from "node:path";
import { harnesses } from "../../../shared/harnesses";
import { createSandboxPipeGrant } from "./createSandboxPipeGrant";

const POLL_MS = 1_000;
const MAX_ATTEMPTS = 3;

/**
 * Codex's Windows sandbox runs commands as its own local accounts, under a write-restricted token. Windows then
 * allows a write only if the pipe grants both the account and one of the token's capability SIDs, so both are granted.
 * Codex adds a capability SID per writable root, so the grant is repeated whenever they change.
 */
export function openPipeToCodexSandbox(): void {
	if (process.platform !== "win32") return;
	const { homeDir } = harnesses.codex;
	const capabilityFile = join(homeDir, "cap_sid");
	const setupFile = join(homeDir, ".sandbox", "setup_marker.json");
	const grant = createSandboxPipeGrant(capabilityFile, setupFile);
	let running = false;

	const refresh = async () => {
		if (running) return;
		running = true;
		// why: a grant is followed by another check, which retries a failure and catches files changed meanwhile
		for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++)
			if (await grant()) break;
		running = false;
	};

	for (const file of [capabilityFile, setupFile])
		watchFile(
			file,
			{ interval: POLL_MS, persistent: false },
			() => void refresh(),
		);
	void refresh();
}
