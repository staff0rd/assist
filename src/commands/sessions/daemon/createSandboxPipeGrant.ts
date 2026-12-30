import { readFileSync } from "node:fs";
import { runWindowScript } from "../web/browser/windowTiles/runWindowScript";
import { codexCapabilitySids } from "./codexCapabilitySids";
import { daemonLog } from "./daemonLog";
import { daemonPaths } from "./daemonPaths";
import { pipeGrantScript } from "./pipeGrantScript";

const GRANT_TIMEOUT_MS = 30_000;

/** Returns a function that grants the sandbox access if anything changed since the last grant, returning whether it is up to date. */
export function createSandboxPipeGrant(
	capabilityFile: string,
	setupFile: string,
): () => Promise<boolean> {
	let granted = "";
	return async () => {
		const sids = codexCapabilitySids(capabilityFile);
		// why: sandbox setup creates the accounts, so finishing it needs a new grant even with the same SIDs
		const wanted = [...sids, readOrEmpty(setupFile)].join("\n");
		if (sids.length === 0 || wanted === granted) return true;
		try {
			await runWindowScript(
				pipeGrantScript(daemonPaths.socket, sids),
				GRANT_TIMEOUT_MS,
			);
			granted = wanted;
			daemonLog(
				`pipe opened to the Codex sandbox (${sids.length} capability SIDs)`,
			);
		} catch (error) {
			const reason = error instanceof Error ? error.message : String(error);
			daemonLog(`could not open the pipe to the Codex sandbox: ${reason}`);
		}
		return false;
	};
}

function readOrEmpty(path: string): string {
	try {
		return readFileSync(path, "utf8");
	} catch {
		return "";
	}
}
