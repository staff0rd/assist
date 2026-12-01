import { connectToDaemon } from "../daemon/connectToDaemon";
import { readSocketLines } from "../daemon/readSocketLines";

type Incoming =
	| { kind: "created"; sessionId: string }
	| { kind: "error"; message: string };

function isErrorFor(
	msg: { type?: string; message?: string; requestType?: string },
	type: string,
): boolean {
	if (msg.type !== "error") return false;
	return msg.requestType === type || (msg.message ?? "").includes(type);
}

function parseIncoming(line: string, type: string): Incoming | null {
	try {
		const msg = JSON.parse(line) as {
			type?: string;
			sessionId?: string;
			message?: string;
			requestType?: string;
		};
		if (isErrorFor(msg, type))
			return { kind: "error", message: msg.message ?? `${type} failed` };
		if (msg.type !== "created" || !msg.sessionId) return null;
		return { kind: "created", sessionId: msg.sessionId };
	} catch {
		return null;
	}
}

export function requestSession(
	message: { type: string } & Record<string, unknown>,
): Promise<string> {
	return new Promise((resolve, reject) => {
		connectToDaemon().then((socket) => {
			let settled = false;
			const finish = (error?: Error, sessionId?: string) => {
				if (settled) return;
				settled = true;
				socket.destroy();
				if (error) reject(error);
				else resolve(sessionId as string);
			};
			readSocketLines(socket, (line) => {
				const incoming = parseIncoming(line, message.type);
				if (!incoming) return;
				if (incoming.kind === "error") finish(new Error(incoming.message));
				else finish(undefined, incoming.sessionId);
			});
			socket.on("error", (error) => finish(error));
			socket.on("close", () =>
				finish(new Error("daemon closed before the session was created")),
			);
			socket.write(`${JSON.stringify(message)}\n`);
		}, reject);
	});
}
