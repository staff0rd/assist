import type * as net from "node:net";
import { connectToDaemon } from "./connectToDaemon";
import { DaemonAccessDeniedError } from "./DaemonAccessDeniedError";

/** Connects to the daemon, or reports a denied connection as a failure and any other as no daemon running. */
export async function connectOrReport(
	onNotRunning: () => void,
): Promise<net.Socket | undefined> {
	try {
		return await connectToDaemon();
	} catch (error) {
		if (error instanceof DaemonAccessDeniedError) {
			console.error(error.message);
			process.exitCode = 1;
		} else {
			onNotRunning();
		}
		return undefined;
	}
}
