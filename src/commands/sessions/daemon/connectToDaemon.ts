import * as net from "node:net";
import { DaemonAccessDeniedError } from "./DaemonAccessDeniedError";
import { daemonPaths } from "./daemonPaths";

export function connectToDaemon(): Promise<net.Socket> {
	return new Promise((resolve, reject) => {
		const socket = net.connect(daemonPaths.socket);
		socket.once("connect", () => resolve(socket));
		socket.once("error", (error: NodeJS.ErrnoException) =>
			reject(
				error.code === "EPERM" || error.code === "EACCES"
					? new DaemonAccessDeniedError(error.code, error)
					: error,
			),
		);
	});
}

/** True when a daemon holds the socket, even one that denies this account access. */
export async function isDaemonRunning(): Promise<boolean> {
	try {
		(await connectToDaemon()).destroy();
		return true;
	} catch (error) {
		return error instanceof DaemonAccessDeniedError;
	}
}
