import { connectWhenUp } from "./connectWhenUp";
import type { CaptureHome } from "./createCaptureHome";
import { daemonSocket } from "./daemonSocket";

const CONNECT_TIMEOUT_MS = 15_000;
const SETTLE_MS = 500;

/** Sends one message and keeps its connection open until the capture state changes. */
export async function holdDaemonMessage(
	capture: CaptureHome,
	message: { type: string } & Record<string, unknown>,
): Promise<void> {
	const socket = await connectWhenUp(
		daemonSocket(capture.home),
		Date.now() + CONNECT_TIMEOUT_MS,
	);
	capture.openPreviews.push(socket);
	await new Promise<void>((resolve, reject) => {
		const timer = setTimeout(resolve, SETTLE_MS);
		socket.on("data", (chunk) => {
			for (const line of chunk.toString().split("\n")) {
				if (!line.includes('"error"')) continue;
				clearTimeout(timer);
				reject(new Error(`${message.type}: ${line}`));
			}
		});
		socket.write(`${JSON.stringify(message)}\n`);
	});
}
