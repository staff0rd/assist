import type { Socket } from "node:net";
import { connectToDaemon } from "./daemon/connectToDaemon";
import { readSocketLines } from "./daemon/readSocketLines";

type Message = Record<string, unknown>;
type OnMessage = (message: Message, reply: (message: Message) => void) => void;

/** Sends one message about this session and holds the connection open until released, so the daemon also sees the command being killed. */
export function holdDaemonSignal(
	message: { type: string } & Record<string, string>,
	onMessage?: OnMessage,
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
		if (onMessage) listen(connected, onMessage);
		connected.write(`${JSON.stringify({ ...message, sessionId })}\n`);
	}, ignoreUnreachableDaemon);

	return () => {
		released = true;
		socket?.destroy();
	};
}

function listen(socket: Socket, onMessage: OnMessage): void {
	const reply = (message: Message) => {
		if (!socket.destroyed) socket.write(`${JSON.stringify(message)}\n`);
	};
	readSocketLines(socket, (line) => {
		let message: Message;
		try {
			message = JSON.parse(line) as Message;
		} catch {
			return;
		}
		onMessage(message, reply);
	});
}

function ignoreUnreachableDaemon(): void {}
