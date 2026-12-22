import type { Socket } from "node:net";
import { connectToDaemon } from "./daemon/connectToDaemon";

/** Sends one message about this session and holds the connection open until released, so the daemon also sees the command being killed. */
export function holdDaemonSignal(
	message: { type: string } & Record<string, string>,
): () => void {
	const sessionId = process.env.ASSIST_SESSION_ID;
	if (!sessionId) return () => {};

	let socket: Socket | undefined;
	let released = false;

	connectToDaemon().then((connected) => {
		if (released) return connected.destroy();
		socket = connected;
		connected.on("error", () => {});
		connected.unref();
		connected.write(`${JSON.stringify({ ...message, sessionId })}\n`);
	}, ignoreUnreachableDaemon);

	return () => {
		released = true;
		socket?.destroy();
	};
}

function ignoreUnreachableDaemon(): void {}
